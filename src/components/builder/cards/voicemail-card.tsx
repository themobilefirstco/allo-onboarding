"use client";

import { Voicemail } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { VoicemailStep } from "@/lib/types";
import { FlowCard } from "../flow-card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function VoicemailCard({ step }: { step: VoicemailStep }) {
  const { dispatch } = useBuilder();
  function update(patch: Partial<VoicemailStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <FlowCard
      icon={Voicemail}
      title="Voicemail"
      tint="bg-sky-50 text-sky-700"
      aiDrafted={step.aiDrafted}
      onDelete={() => dispatch({ type: "delete_step", stepId: step.id })}
    >
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">
          What the caller hears before leaving a message
        </p>
        <Textarea
          value={step.greeting}
          onChange={(e) => update({ greeting: e.target.value })}
          rows={2}
          className="text-sm italic"
        />
      </div>
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">
          Send the message to
        </p>
        <Input
          type="email"
          value={step.notifyEmail}
          onChange={(e) => update({ notifyEmail: e.target.value })}
          placeholder="team@yourbusiness.com"
          className="text-sm"
        />
        <p className="text-[11px] text-muted-foreground mt-1">
          We email a transcript and an audio link.
        </p>
      </div>
    </FlowCard>
  );
}
