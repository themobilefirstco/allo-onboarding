"use client";

import { BuilderProvider } from "@/lib/store/builder-store";
import { emptyState } from "@/lib/seed";
import { WizardShell } from "@/components/wizard/wizard-shell";

export default function WizardPage() {
  return (
    <BuilderProvider
      scope="wizard"
      initial={{ ...emptyState(), aiDraftSeen: true, numbers: [] }}
    >
      <WizardShell />
    </BuilderProvider>
  );
}
