"use client";

import { useEffect, useState } from "react";
import type { Edge, Node } from "@xyflow/react";
import { Position } from "@xyflow/react";
import type { BuilderState, FlowStep, NumberLine } from "@/lib/types";
import { elkLayout, type NodePortHints } from "./layout";

export interface GraphInput {
  state: BuilderState;
  activeNumber: NumberLine | undefined;
}

interface DanglingHook {
  fromStepId: string;
  branchKey: string; // "next", "menu:opt-id", "menu:fallback", "hours:open", "hours:closed", "root"
  label?: string;
}

const NODE_HEIGHT_BY_KIND: Record<FlowStep["kind"], number> = {
  ring_users: 280,
  phone_menu: 380,
  forward_outside: 170,
  voicemail: 200,
  play_message: 140,
  business_hours: 150,
};

const NODE_WIDTH = 320;
const INCOMING_HEIGHT = 90;
const ADD_HEIGHT = 56;

export interface DerivedGraph {
  nodes: Node[];
  edges: Edge[];
  /** Per-node ordered list of source-handle ids (left-to-right). Used to pin ELK ports. */
  portHints: NodePortHints;
  layoutKey: string;
}

/**
 * Build the raw nodes + edges from state. Layout is done separately (async via ELK).
 */
export function deriveGraph({ state, activeNumber }: GraphInput): DerivedGraph {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const portHints: NodePortHints = {};

  if (!activeNumber) return { nodes, edges, portHints, layoutKey: "" };

  const positions = state.positions ?? {};

  function pinnedPos(id: string) {
    return positions[id];
  }

  nodes.push({
    id: "incoming",
    type: "incoming",
    position: pinnedPos("incoming") ?? { x: 0, y: 0 },
    width: NODE_WIDTH,
    height: INCOMING_HEIGHT,
    data: { number: activeNumber },
    draggable: true,
    selectable: false,
    sourcePosition: Position.Bottom,
  });

  const visited = new Set<string>();
  const dangling: DanglingHook[] = [];

  function visit(stepId: string, parent: { id: string; sourceHandle?: string; label?: string }) {
    const step = state.steps[stepId];
    if (!step) return;
    const isLoop = visited.has(stepId);
    edges.push({
      id: `${parent.id}:${parent.sourceHandle ?? "out"}->${stepId}`,
      source: parent.id,
      target: stepId,
      sourceHandle: parent.sourceHandle,
      type: "branch",
      data: { label: parent.label, loop: isLoop },
    });
    if (isLoop) return;
    visited.add(stepId);
    nodes.push({
      id: stepId,
      type: stepKindToNodeType(step.kind),
      position: pinnedPos(stepId) ?? { x: 0, y: 0 },
      width: NODE_WIDTH,
      height: NODE_HEIGHT_BY_KIND[step.kind],
      data: { step },
      draggable: true,
      dragHandle: ".node-drag-handle",
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
    });
    switch (step.kind) {
      case "ring_users": {
        if (step.next) visit(step.next, { id: stepId, label: "if nobody picks up" });
        else dangling.push({ fromStepId: stepId, branchKey: "next", label: "if nobody picks up" });
        break;
      }
      case "play_message": {
        if (step.next) visit(step.next, { id: stepId, label: "then" });
        else dangling.push({ fromStepId: stepId, branchKey: "next", label: "then" });
        break;
      }
      case "phone_menu": {
        // ELK port order, left-to-right: option 1 → option N → fallback.
        portHints[stepId] = [
          ...step.options.map((o) => `opt-${o.id}`),
          "fallback",
        ];
        for (const opt of step.options) {
          const handle = `opt-${opt.id}`;
          const label = `press ${opt.digit}${opt.label ? ` · ${opt.label}` : ""}`;
          if (opt.next) visit(opt.next, { id: stepId, sourceHandle: handle, label });
          else dangling.push({ fromStepId: stepId, branchKey: `menu:${opt.id}`, label });
        }
        if (step.fallback) {
          visit(step.fallback, { id: stepId, sourceHandle: "fallback", label: "if no input" });
        } else {
          dangling.push({ fromStepId: stepId, branchKey: "menu:fallback", label: "if no input" });
        }
        break;
      }
      case "business_hours": {
        portHints[stepId] = ["open", "closed"];
        if (step.openNext)
          visit(step.openNext, { id: stepId, sourceHandle: "open", label: "during open hours" });
        else
          dangling.push({ fromStepId: stepId, branchKey: "hours:open", label: "during open hours" });
        if (step.closedNext)
          visit(step.closedNext, { id: stepId, sourceHandle: "closed", label: "outside open hours" });
        else
          dangling.push({ fromStepId: stepId, branchKey: "hours:closed", label: "outside open hours" });
        break;
      }
      case "forward_outside":
      case "voicemail":
        break;
    }
  }

  if (activeNumber.rootStepId && state.steps[activeNumber.rootStepId]) {
    visit(activeNumber.rootStepId, { id: "incoming" });
  } else {
    dangling.push({ fromStepId: "incoming", branchKey: "root" });
  }

  for (const d of dangling) {
    const addId = `add:${d.fromStepId}:${d.branchKey}`;
    nodes.push({
      id: addId,
      type: "addStep",
      position: pinnedPos(addId) ?? { x: 0, y: 0 },
      width: 220,
      height: ADD_HEIGHT,
      data: {
        fromStepId: d.fromStepId,
        branchKey: d.branchKey,
        rootForNumberId: d.fromStepId === "incoming" ? activeNumber.id : undefined,
      },
      draggable: false,
      selectable: false,
      targetPosition: Position.Top,
    });
    const sourceHandle =
      d.branchKey === "next" || d.branchKey === "root"
        ? undefined
        : d.branchKey.startsWith("menu:")
          ? d.branchKey === "menu:fallback"
            ? "fallback"
            : `opt-${d.branchKey.slice(5)}`
          : d.branchKey === "hours:open"
            ? "open"
            : "closed";
    edges.push({
      id: `${d.fromStepId}:${sourceHandle ?? "out"}->${addId}`,
      source: d.fromStepId,
      target: addId,
      sourceHandle,
      type: "branch",
      data: { label: d.label, dashed: true },
    });
  }

  // Stable key so the layout effect knows when to re-run
  const layoutKey = nodes.map((n) => n.id).join("|");
  return { nodes, edges, portHints, layoutKey };
}

/**
 * Hook: returns nodes + edges, runs ELK layout for any node that doesn't have a pinned position.
 */
export function useGraph({ state, activeNumber }: GraphInput) {
  const [graph, setGraph] = useState<{ nodes: Node[]; edges: Edge[] }>({
    nodes: [],
    edges: [],
  });

  const derived = deriveGraph({ state, activeNumber });

  useEffect(() => {
    const positions = state.positions ?? {};
    const needsLayout = derived.nodes.some((n) => !positions[n.id]);
    if (!needsLayout) {
      setGraph({ nodes: derived.nodes, edges: derived.edges });
      return;
    }
    let cancelled = false;
    (async () => {
      const out = await elkLayout(derived.nodes, derived.edges, derived.portHints);
      if (cancelled) return;
      // Apply pinned overrides on top
      const merged = out.nodes.map((n) =>
        positions[n.id] ? { ...n, position: positions[n.id] } : n
      );
      setGraph({ nodes: merged, edges: out.edges });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [derived.layoutKey, state.positions]);

  return graph;
}

function stepKindToNodeType(kind: FlowStep["kind"]): string {
  switch (kind) {
    case "ring_users": return "ringUsers";
    case "phone_menu": return "phoneMenu";
    case "forward_outside": return "forwardOutside";
    case "voicemail": return "voicemail";
    case "play_message": return "playMessage";
    case "business_hours": return "businessHours";
  }
}
