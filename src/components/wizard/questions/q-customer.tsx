"use client";

import { useEffect, useRef } from "react";
import { useBuilder } from "@/lib/store/builder-store";
import { QShell } from "../q-shell";

export function QCustomer({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { state, dispatch } = useBuilder();
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  const ready = state.customerName.trim().length > 0;

  return (
    <QShell
      eyebrow="Step 1"
      title="Who are we setting up Allo for?"
      subtitle="The company name. We use this on every screen + on the email we send to the team."
      onNext={ready ? onNext : undefined}
      onBack={onBack}
      nextDisabled={!ready}
    >
      <input
        ref={ref}
        value={state.customerName}
        onChange={(e) => dispatch({ type: "set_customer", name: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter" && ready) onNext();
        }}
        placeholder="e.g. Acme Restaurant"
        className="w-full text-[24px] font-grotesque font-semibold tracking-tight bg-transparent border-0 border-b-2 border-[var(--color-border-brand)] focus:border-[var(--color-extra-highlight)] focus:outline-none px-0 py-2 transition-colors placeholder:text-[rgba(11,33,32,0.25)]"
      />
    </QShell>
  );
}
