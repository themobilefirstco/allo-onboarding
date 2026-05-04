"use client";

import { NumbersBar } from "./numbers-bar";
import { FlowGraph } from "./canvas/flow-graph";
import { MobileFlowStack } from "./mobile-flow-stack";

/**
 * The flow editing surface.
 * Desktop (≥ lg) → Zapier-style React Flow canvas.
 * Mobile (< lg) → vertical card stack (canvas UX is poor on small screens).
 * Both render NumbersBar at the top so the rep can switch lines.
 */
export function FlowCanvas() {
  return (
    <div className="space-y-4">
      <NumbersBar />
      <div className="hidden lg:block">
        <FlowGraph />
      </div>
      <div className="lg:hidden">
        <MobileFlowStack />
      </div>
    </div>
  );
}
