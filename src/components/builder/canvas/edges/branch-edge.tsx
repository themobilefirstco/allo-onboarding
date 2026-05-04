"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from "@xyflow/react";

interface BranchEdgeData {
  label?: string;
  dashed?: boolean;
  loop?: boolean;
}

export function BranchEdge(props: EdgeProps) {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    style,
  } = props;
  const d = (data ?? {}) as BranchEdgeData;
  const [path] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 14,
  });

  // Place the label near the source (where the branch leaves the parent node)
  // not at the smoothstep midpoint which lands far off the wire visually.
  const labelX = sourceX;
  const labelY = sourceY + 22;

  const strokeStyle: React.CSSProperties = {
    ...style,
    stroke: "rgba(11,33,32,0.34)",
    strokeWidth: 1.5,
    strokeDasharray: d.dashed ? "5 5" : undefined,
  };

  return (
    <>
      <BaseEdge id={id} path={path} style={strokeStyle} />
      {d.label && (
        <EdgeLabelRenderer>
          <div
            className="branch-pill nodrag nopan absolute pointer-events-none"
            style={{
              transform: `translate(-50%,0) translate(${labelX}px,${labelY}px)`,
            }}
          >
            {d.loop ? "↺ " : ""}
            {d.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
