"use client";

import { Narration } from "./narration";
import { ReadinessChecklist } from "./readiness-checklist";
import { ExportActions } from "./export-actions";

/**
 * Right pane = WORDS ONLY.
 * The canvas in the middle is the visual; we don't duplicate it here.
 */
export function PreviewPane() {
  return (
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
          Autosaves locally · Share the URL on your Meet to co-edit
        </p>
      </div>
    </div>
  );
}
