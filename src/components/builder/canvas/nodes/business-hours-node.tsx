"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Clock3 } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { BusinessHoursStep } from "@/lib/types";
import { NodeShell } from "../node-shell";
import { Input } from "@/components/ui/input";

export function BusinessHoursNode({ data }: NodeProps) {
  const step = (data as { step: BusinessHoursStep }).step;
  const { dispatch } = useBuilder();
  function update(patch: Partial<BusinessHoursStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <NodeShell
        kind="business_hours"
        icon={Clock3}
        caption="OPEN & CLOSED HOURS"
        stepId={step.id}
        aiDrafted={step.aiDrafted}
      >
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[rgba(11,33,32,0.5)] font-medium mb-1">
            When are you open?
          </p>
          <Input
            value={step.schedule}
            onChange={(e) => update({ schedule: e.target.value })}
            placeholder="Mon–Fri, 9 a.m.–7 p.m."
            className="text-[12px] h-8"
          />
        </div>
      </NodeShell>
      <Handle type="source" position={Position.Bottom} id="open" style={{ left: "30%" }} />
      <Handle type="source" position={Position.Bottom} id="closed" style={{ left: "70%" }} />
    </>
  );
}
