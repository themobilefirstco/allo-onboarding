"use client";

import { MessageSquareText } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { PlayMessageStep } from "@/lib/types";
import { FlowCard } from "../flow-card";
import { Textarea } from "@/components/ui/textarea";

export function PlayMessageCard({ step }: { step: PlayMessageStep }) {
  const { dispatch } = useBuilder();
  function update(patch: Partial<PlayMessageStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <FlowCard
      icon={MessageSquareText}
      title="Play a message"
      tint="bg-blue-50 text-blue-700"
      aiDrafted={step.aiDrafted}
      onDelete={() => dispatch({ type: "delete_step", stepId: step.id })}
    >
      <Textarea
        value={step.message}
        onChange={(e) => update({ message: e.target.value })}
        rows={2}
        className="text-sm italic"
        placeholder="e.g. We're closed for the holidays. Back on Monday."
      />
    </FlowCard>
  );
}
