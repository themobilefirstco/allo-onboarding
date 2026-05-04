"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { MessageSquareText } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { PlayMessageStep } from "@/lib/types";
import { NodeShell } from "../node-shell";
import { Textarea } from "@/components/ui/textarea";

export function PlayMessageNode({ data }: NodeProps) {
  const step = (data as { step: PlayMessageStep }).step;
  const { dispatch } = useBuilder();
  function update(patch: Partial<PlayMessageStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <NodeShell
        kind="play_message"
        icon={MessageSquareText}
        caption="PLAY A MESSAGE"
        stepId={step.id}
        aiDrafted={step.aiDrafted}
      >
        <Textarea
          value={step.message}
          onChange={(e) => update({ message: e.target.value })}
          rows={2}
          className="text-[12px] italic leading-snug"
          placeholder="e.g. Closed for the holidays."
        />
      </NodeShell>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}
