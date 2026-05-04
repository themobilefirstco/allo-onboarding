"use client";

import { Clock3 } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { BusinessHoursStep } from "@/lib/types";
import { FlowCard } from "../flow-card";
import { Input } from "@/components/ui/input";

export function BusinessHoursCard({ step }: { step: BusinessHoursStep }) {
  const { dispatch } = useBuilder();
  function update(patch: Partial<BusinessHoursStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }
  return (
    <FlowCard
      icon={Clock3}
      title="Open & closed hours"
      tint="bg-rose-50 text-rose-700"
      aiDrafted={step.aiDrafted}
      onDelete={() => dispatch({ type: "delete_step", stepId: step.id })}
    >
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">
          When are you open?
        </p>
        <Input
          value={step.schedule}
          onChange={(e) => update({ schedule: e.target.value })}
          placeholder="Mon–Fri, 9 a.m.–7 p.m."
          className="text-sm"
        />
        <p className="text-[11px] text-muted-foreground mt-1">
          Free text for now — onboarding will translate to the system schedule.
        </p>
      </div>
    </FlowCard>
  );
}
