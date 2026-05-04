"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useBuilder, emptyStep } from "@/lib/store/builder-store";
import type { StepKind } from "@/lib/types";
import { AddStepPopover } from "../../add-step-popover";

interface AddStepData {
  fromStepId: string;
  branchKey: string;
  rootForNumberId?: string;
}

export function AddStepNode({ data }: NodeProps) {
  const d = data as unknown as AddStepData;
  const { dispatch, newStepId } = useBuilder();
  const [open, setOpen] = useState(false);

  function pick(kind: StepKind) {
    const id = newStepId();
    dispatch({ type: "add_step", step: emptyStep(kind, id) });
    if (d.rootForNumberId) {
      dispatch({ type: "set_root", numberId: d.rootForNumberId, stepId: id });
    } else if (d.branchKey === "next") {
      dispatch({ type: "set_next", stepId: d.fromStepId, next: id });
    } else if (d.branchKey.startsWith("menu:")) {
      const optId = d.branchKey.slice(5);
      if (optId === "fallback") {
        dispatch({
          type: "set_menu_fallback",
          stepId: d.fromStepId,
          next: id,
        });
      } else {
        dispatch({
          type: "set_menu_option_next",
          stepId: d.fromStepId,
          optionId: optId,
          next: id,
        });
      }
    } else if (d.branchKey === "hours:open" || d.branchKey === "hours:closed") {
      dispatch({
        type: "set_business_branch",
        stepId: d.fromStepId,
        which: d.branchKey === "hours:open" ? "open" : "closed",
        next: id,
      });
    }
    setOpen(false);
  }

  return (
    <div className="relative" style={{ width: 220 }}>
      <Handle type="target" position={Position.Top} />
      <div onClick={(e) => e.stopPropagation()}>
        <AddStepPopover
          trigger="inline"
          onPick={pick}
          align="center"
          forceOpen={open}
          onOpenChange={setOpen}
          label={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[rgba(11,33,32,0.3)] bg-white/80 backdrop-blur-sm px-3 py-2 text-[12px] font-medium text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] hover:border-[var(--color-extra-highlight)]/40 transition-colors shadow-[var(--shadow-xxsmall)]">
              <Plus className="size-3.5" /> Add what happens next
            </span>
          }
        />
      </div>
    </div>
  );
}
