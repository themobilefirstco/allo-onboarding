import ELK, { type ElkNode, type ElkPort } from "elkjs/lib/elk.bundled.js";
import { Position, type Edge, type Node } from "@xyflow/react";

const elk = new ELK();

const LAYOUT_OPTS: Record<string, string> = {
  "elk.algorithm": "layered",
  "elk.direction": "DOWN",
  "elk.layered.spacing.nodeNodeBetweenLayers": "120",
  "elk.spacing.nodeNode": "60",
  "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
  "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
  "elk.layered.spacing.edgeNodeBetweenLayers": "30",
  "elk.layered.crossingMinimization.semiInteractive": "true",
  "elk.padding": "[top=24,left=24,right=24,bottom=24]",
};

interface LayoutOpts {
  defaultNodeWidth?: number;
  defaultNodeHeight?: number;
}

/**
 * Each entry maps a node id to the source-handle ids that exit its bottom edge,
 * left-to-right. ELK pins them so the children line up under the matching handle
 * and edges don't cross.
 */
export interface NodePortHints {
  [nodeId: string]: string[];
}

export async function elkLayout(
  nodes: Node[],
  edges: Edge[],
  portHints: NodePortHints = {},
  { defaultNodeWidth = 320, defaultNodeHeight = 200 }: LayoutOpts = {}
): Promise<{ nodes: Node[]; edges: Edge[] }> {
  if (nodes.length === 0) return { nodes, edges };

  const elkNodes: ElkNode[] = nodes.map((n) => {
    const w = n.width ?? defaultNodeWidth;
    const h = n.height ?? defaultNodeHeight;
    const handles = portHints[n.id];
    if (handles && handles.length > 0) {
      const ports: ElkPort[] = handles.map((handleId, idx) => {
        const pct = (idx + 1) / (handles.length + 1);
        return {
          id: `${n.id}.${handleId}`,
          x: w * pct,
          y: h,
          layoutOptions: { "org.eclipse.elk.port.side": "SOUTH" },
        };
      });
      // Add the implicit input port at top-center
      ports.unshift({
        id: `${n.id}.in`,
        x: w / 2,
        y: 0,
        layoutOptions: { "org.eclipse.elk.port.side": "NORTH" },
      });
      return {
        id: n.id,
        width: w,
        height: h,
        ports,
        layoutOptions: {
          "org.eclipse.elk.portConstraints": "FIXED_POS",
        },
      };
    }
    return { id: n.id, width: w, height: h };
  });

  const elkEdges = edges.map((e) => {
    const sourceHas = portHints[e.source]?.length;
    const sourceRef =
      sourceHas && e.sourceHandle
        ? `${e.source}.${e.sourceHandle}`
        : e.source;
    const targetHas = portHints[e.target]?.length;
    const targetRef = targetHas ? `${e.target}.in` : e.target;
    return {
      id: e.id,
      sources: [sourceRef],
      targets: [targetRef],
    };
  });

  const result = await elk.layout({
    id: "root",
    layoutOptions: LAYOUT_OPTS,
    children: elkNodes,
    edges: elkEdges,
  });

  const positionById = new Map<string, { x: number; y: number }>();
  for (const c of result.children ?? []) {
    if (typeof c.x === "number" && typeof c.y === "number") {
      positionById.set(c.id, { x: c.x, y: c.y });
    }
  }

  const laidOut: Node[] = nodes.map((n) => {
    const p = positionById.get(n.id);
    return {
      ...n,
      position: p ?? n.position ?? { x: 0, y: 0 },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
    };
  });

  return { nodes: laidOut, edges };
}
