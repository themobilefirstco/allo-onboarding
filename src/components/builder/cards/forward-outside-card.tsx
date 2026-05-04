"use client";

import { PhoneForwarded } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { ForwardOutsideStep } from "@/lib/types";
import { FlowCard } from "../flow-card";
import { Input } from "@/components/ui/input";

export function ForwardOutsideCard({ step }: { step: ForwardOutsideStep }) {
  const { dispatch } = useBuilder();
  function update(patch: Partial<ForwardOutsideStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <FlowCard
      icon={PhoneForwarded}
      title="Forward to another number"
      tint="bg-amber-50 text-amber-700"
      aiDrafted={step.aiDrafted}
      onDelete={() => dispatch({ type: "delete_step", stepId: step.id })}
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1.5">
            Phone number
          </p>
          <Input
            value={step.phoneNumber}
            onChange={(e) => update({ phoneNumber: e.target.value })}
            placeholder="+1 (800) 555-0199"
            className="font-mono text-sm"
          />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1.5">
            Label (for your reference)
          </p>
          <Input
            value={step.label ?? ""}
            onChange={(e) => update({ label: e.target.value })}
            placeholder="e.g. Answering service"
            className="text-sm"
          />
        </div>
      </div>
    </FlowCard>
  );
}
