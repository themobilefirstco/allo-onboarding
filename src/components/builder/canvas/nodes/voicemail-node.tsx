"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Voicemail } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { VoicemailStep } from "@/lib/types";
import { NodeShell } from "../node-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function VoicemailNode({ data }: NodeProps) {
  const step = (data as { step: VoicemailStep }).step;
  const { dispatch } = useBuilder();
  function update(patch: Partial<VoicemailStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <NodeShell
        kind="voicemail"
        icon={Voicemail}
        caption="VOICEMAIL"
        stepId={step.id}
        aiDrafted={step.aiDrafted}
      >
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[rgba(11,33,32,0.5)] font-medium mb-1">
            Greeting
          </p>
          <Textarea
            value={step.greeting}
            onChange={(e) => update({ greeting: e.target.value })}
            rows={2}
            className="text-[12px] italic leading-snug"
          />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[rgba(11,33,32,0.5)] font-medium mb-1">
            Send the message to
          </p>
          <Input
            type="email"
            value={step.notifyEmail}
            onChange={(e) => update({ notifyEmail: e.target.value })}
            placeholder="team@yourbusiness.com"
            className="text-[12px] h-8"
          />
        </div>
      </NodeShell>
    </>
  );
}
