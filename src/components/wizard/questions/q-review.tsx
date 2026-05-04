"use client";

import { useBuilder } from "@/lib/store/builder-store";
import { Narration } from "@/components/preview/narration";
import { ReadinessChecklist } from "@/components/preview/readiness-checklist";
import { ExportActions } from "@/components/preview/export-actions";
import { QShell } from "../q-shell";

export function QReview({ onBack }: { onBack: () => void }) {
  const { state } = useBuilder();
  return (
    <QShell
      eyebrow="Review"
      title={<>Looking good — ready to send to onboarding?</>}
      subtitle="Read this to your customer to confirm. Edit anything by going back."
      onBack={onBack}
      showNext={false}
    >
      <div className="rounded-2xl border border-[var(--color-border-brand)] bg-white shadow-[var(--shadow-large)] overflow-hidden">
        <div className="h-[3px]" style={{ background: "var(--color-yellow-gradient)" }} />
        <div className="p-4 space-y-4">
          <div>
            <p className="heading-style-cap mb-2">What the caller experiences</p>
            <Narration />
          </div>
          <ReadinessChecklist />
          <ExportActions />
          <p className="text-[11px] text-[rgba(11,33,32,0.45)] text-center pt-1">
            {state.numbers.length} phone line{state.numbers.length === 1 ? "" : "s"} ·{" "}
            {Object.keys(state.steps).length} steps ·{" "}
            {state.team.filter((m) => m.name.trim()).length} teammates
          </p>
        </div>
      </div>
    </QShell>
  );
}
