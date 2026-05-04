"use client";

import { useCallback, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  ControlButton,
  MiniMap,
  Panel,
  ConnectionMode,
  useReactFlow,
  type EdgeTypes,
  type NodeTypes,
  type Connection,
  type IsValidConnection,
  type NodeChange,
  type Edge,
} from "@xyflow/react";
import { Sparkles, Phone, Wand2 } from "lucide-react";
import { useBuilder, emptyStep } from "@/lib/store/builder-store";
import type { StepKind } from "@/lib/types";
import { useGraph } from "./use-graph-from-state";
import { IncomingNode } from "./nodes/incoming-node";
import { RingUsersNode } from "./nodes/ring-users-node";
import { PhoneMenuNode } from "./nodes/phone-menu-node";
import { ForwardOutsideNode } from "./nodes/forward-outside-node";
import { VoicemailNode } from "./nodes/voicemail-node";
import { PlayMessageNode } from "./nodes/play-message-node";
import { BusinessHoursNode } from "./nodes/business-hours-node";
import { AddStepNode } from "./nodes/add-step-node";
import { BranchEdge } from "./edges/branch-edge";

const nodeTypes: NodeTypes = {
  incoming: IncomingNode,
  ringUsers: RingUsersNode,
  phoneMenu: PhoneMenuNode,
  forwardOutside: ForwardOutsideNode,
  voicemail: VoicemailNode,
  playMessage: PlayMessageNode,
  businessHours: BusinessHoursNode,
  addStep: AddStepNode,
};

const edgeTypes: EdgeTypes = {
  branch: BranchEdge,
};

const defaultEdgeOptions = { type: "branch" as const };

export function FlowGraph() {
  return (
    <ReactFlowProvider>
      <FlowGraphInner />
    </ReactFlowProvider>
  );
}

function FlowGraphInner() {
  const { state, activeNumber, dispatch, newStepId, loadTemplate } = useBuilder();
  const active = activeNumber();

  if (!active?.rootStepId) {
    return (
      <EmptyStateCard
        loadTemplate={loadTemplate}
        onPickKind={(kind) => {
          if (!active) return;
          const id = newStepId();
          dispatch({ type: "add_step", step: emptyStep(kind, id) });
          dispatch({ type: "set_root", numberId: active.id, stepId: id });
        }}
      />
    );
  }

  return <PopulatedGraph />;
}

function PopulatedGraph() {
  const { state, activeNumber, dispatch } = useBuilder();
  const active = activeNumber();
  const { nodes, edges } = useGraph({ state, activeNumber: active });
  const rf = useReactFlow();
  const [tidying, setTidying] = useState(false);

  // Persist user drags into BuilderState.positions
  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      for (const c of changes) {
        if (c.type === "position" && c.position && !c.dragging) {
          dispatch({
            type: "set_position",
            nodeId: c.id,
            x: c.position.x,
            y: c.position.y,
          });
        }
      }
    },
    [dispatch]
  );

  const isValidConnection: IsValidConnection<Edge> = useCallback(
    (conn) => {
      if (!conn.source || !conn.target) return false;
      if (conn.source === conn.target) return false; // no self-loop
      if (conn.target === "incoming") return false; // can't loop back to incoming
      // Don't connect into AddStep nodes — those are placeholders
      const tNode = nodes.find((n) => n.id === conn.target);
      if (!tNode || tNode.type === "addStep") return false;
      return true;
    },
    [nodes]
  );

  const onConnect = useCallback(
    (conn: Connection) => {
      if (!conn.source || !conn.target) return;
      const handle = conn.sourceHandle;

      // ring_users.next  /  play_message.next  → set_next
      // phone_menu.opt-XXX → set_menu_option_next
      // phone_menu.fallback → set_menu_fallback
      // business_hours.open / closed → set_business_branch
      if (!handle || handle === "out") {
        dispatch({ type: "set_next", stepId: conn.source, next: conn.target });
        return;
      }
      if (handle.startsWith("opt-")) {
        const optionId = handle.slice(4);
        dispatch({
          type: "set_menu_option_next",
          stepId: conn.source,
          optionId,
          next: conn.target,
        });
        return;
      }
      if (handle === "fallback") {
        dispatch({ type: "set_menu_fallback", stepId: conn.source, next: conn.target });
        return;
      }
      if (handle === "open" || handle === "closed") {
        dispatch({
          type: "set_business_branch",
          stepId: conn.source,
          which: handle,
          next: conn.target,
        });
        return;
      }
    },
    [dispatch]
  );

  const onTidyUp = useCallback(async () => {
    setTidying(true);
    dispatch({ type: "clear_positions" });
    // The hook re-runs ELK on its own when positions clear; we just need to wait
    // a tick then fit the view to the new layout.
    setTimeout(() => {
      rf.fitView({ padding: 0.2, duration: 380 });
      setTidying(false);
    }, 220);
  }, [dispatch, rf]);

  return (
    <div
      className="relative w-full rounded-2xl border border-[var(--color-border-brand)] bg-white overflow-hidden shadow-[var(--shadow-small)]"
      style={{ height: "min(78vh, 760px)" }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        nodesDraggable
        nodesConnectable
        elementsSelectable
        zoomOnScroll
        zoomOnPinch
        panOnScroll={false}
        panOnDrag
        selectionOnDrag={false}
        connectionMode={ConnectionMode.Loose}
        snapToGrid
        snapGrid={[8, 8]}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1.0 }}
        minZoom={0.3}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
        deleteKeyCode={null}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="rgba(11,33,32,0.07)"
        />
        <Controls position="bottom-right" showInteractive={false} showZoom showFitView>
          <ControlButton
            onClick={onTidyUp}
            title="Tidy up — auto-layout the flow"
            disabled={tidying}
          >
            <Wand2 className="size-3.5" />
          </ControlButton>
        </Controls>
        <MiniMap
          position="top-right"
          pannable
          zoomable
          maskColor="rgba(246,245,242,0.7)"
          nodeColor={(n) => {
            switch (n.type) {
              case "incoming": return "#0b2120";
              case "ringUsers": return "#008a60";
              case "phoneMenu": return "#9d59e3";
              case "forwardOutside": return "#ff8d28";
              case "voicemail": return "#4576ed";
              case "playMessage": return "#24b3f5";
              case "businessHours": return "#eb00eb";
              default: return "#d1cebd";
            }
          }}
          style={{ width: 144, height: 96 }}
        />

        <Panel position="top-left" className="!m-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-[var(--color-border-brand)] px-2.5 py-1 text-[11px] shadow-[var(--shadow-xxsmall)]">
            <Phone className="size-3 text-[var(--color-extra-highlight)]" />
            <span className="text-[rgba(11,33,32,0.55)]">Editing</span>
            <span className="font-medium">{active?.label ?? "—"}</span>
            <span className="font-mono text-[rgba(11,33,32,0.45)] text-[10px]">
              {active?.e164 || "no number"}
            </span>
          </div>
        </Panel>

        <Panel position="bottom-left" className="!m-3">
          <p className="text-[10px] text-[rgba(11,33,32,0.5)] flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-[var(--color-border-brand)] rounded-full px-2.5 py-1">
            <kbd className="font-mono text-[9px] px-1 py-px border border-[var(--color-border-brand)] rounded bg-white">⌘</kbd>
            +
            <span>scroll to zoom · drag to pan · drag a handle to connect</span>
          </p>
        </Panel>
      </ReactFlow>
    </div>
  );
}

function EmptyStateCard({
  loadTemplate,
  onPickKind,
}: {
  loadTemplate: (k: "restaurant" | "doctor" | "real_estate" | "trades") => void;
  onPickKind: (kind: StepKind) => void;
}) {
  const { activeNumber } = useBuilder();
  const active = activeNumber();
  const [otherOpen, setOtherOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-dashed border-[var(--color-border-brand-strong)] bg-white p-6 sm:p-8">
      <div className="max-w-[480px] mx-auto space-y-5">
        <div className="text-center space-y-1.5">
          <p className="heading-style-cap">
            {active?.label ? `${active.label} · ${active.e164 || "no number"}` : ""}
          </p>
          <h3 className="heading-style-h4">What happens when this number rings?</h3>
          <p className="text-[13px] text-[rgba(11,33,32,0.6)]">
            Pick a template that matches the business — or build your own.
          </p>
        </div>
        <div>
          <p className="heading-style-cap text-center mb-2">
            <Sparkles className="size-3 inline -mt-0.5 mr-1 text-[var(--color-yellow)]" />
            Quick start
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Tpl label="Restaurant" sub="Reservations + delivery menu" onClick={() => loadTemplate("restaurant")} />
            <Tpl label="Doctor's office" sub="Appointments + on-call" onClick={() => loadTemplate("doctor")} />
            <Tpl label="Real estate" sub="Cascade ringing on agents" onClick={() => loadTemplate("real_estate")} />
            <Tpl label="Trades" sub="Open hours + after-hours line" onClick={() => loadTemplate("trades")} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[var(--color-border-brand)]" />
          <span className="heading-style-cap !text-[10px]">or build it yourself</span>
          <div className="flex-1 h-px bg-[var(--color-border-brand)]" />
        </div>
        <div className="flex flex-wrap gap-1.5 justify-center">
          <Q onClick={() => onPickKind("ring_users")} label="Ring my team" />
          <Q onClick={() => onPickKind("phone_menu")} label="Phone menu" />
          <Q onClick={() => onPickKind("voicemail")} label="Voicemail" />
          <Q onClick={() => onPickKind("forward_outside")} label="Forward" />
          <button
            onClick={() => setOtherOpen((v) => !v)}
            className="text-[12px] font-medium text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] px-2 py-2"
          >
            More…
          </button>
        </div>
        {otherOpen && (
          <div className="grid grid-cols-2 gap-1.5">
            <Q onClick={() => onPickKind("play_message")} label="Play a message" />
            <Q onClick={() => onPickKind("business_hours")} label="Open & closed hours" />
          </div>
        )}
      </div>
    </div>
  );
}

function Tpl({ label, sub, onClick }: { label: string; sub: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-lg border border-[var(--color-border-brand)] bg-white p-2.5 hover:border-[var(--color-extra-highlight)]/40 hover:bg-[var(--color-extra-highlight-light)] transition-colors"
    >
      <p className="text-[13px] font-semibold">{label}</p>
      <p className="text-[11px] text-[rgba(11,33,32,0.55)] leading-snug">{sub}</p>
    </button>
  );
}

function Q({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="text-[12px] font-medium border border-[var(--color-border-brand)] bg-white rounded-md px-2.5 py-1.5 hover:border-[var(--color-extra-highlight)]/40 hover:bg-[var(--color-extra-highlight-light)] transition-colors"
    >
      + {label}
    </button>
  );
}
