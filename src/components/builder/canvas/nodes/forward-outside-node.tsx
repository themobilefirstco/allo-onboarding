"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { PhoneForwarded } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { ForwardOutsideStep } from "@/lib/types";
import { NodeShell } from "../node-shell";
import { Input } from "@/components/ui/input";

export function ForwardOutsideNode({ data }: NodeProps) {
  const step = (data as { step: ForwardOutsideStep }).step;
  const { dispatch } = useBuilder();
  function update(patch: Partial<ForwardOutsideStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <NodeShell
        kind="forward_outside"
        icon={PhoneForwarded}
        caption="FORWARD"
        stepId={step.id}
        aiDrafted={step.aiDrafted}
      >
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[rgba(11,33,32,0.5)] font-medium mb-1">
            Phone number
          </p>
          <Input
            value={step.phoneNumber}
            onChange={(e) => update({ phoneNumber: e.target.value })}
            placeholder="+1 (800) 555-0199"
            className="font-mono text-[12px] h-8"
          />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[rgba(11,33,32,0.5)] font-medium mb-1">
            Label
          </p>
          <Input
            value={step.label ?? ""}
            onChange={(e) => update({ label: e.target.value })}
            placeholder="e.g. Answering service"
            className="text-[12px] h-8"
          />
        </div>
      </NodeShell>
    </>
  );
}
