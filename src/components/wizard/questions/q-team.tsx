"use client";

import { useBuilder } from "@/lib/store/builder-store";
import { TeamTable } from "@/components/builder/team-table";
import { QShell } from "../q-shell";

export function QTeam({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { state } = useBuilder();
  const filledRows = state.team.filter((m) => m.name.trim().length > 0).length;

  return (
    <QShell
      eyebrow="Almost done"
      title={
        <>
          Who works at{" "}
          <span className="relative inline-block">
            <span className="relative z-10">
              {state.customerName || "this company"}
            </span>
            <span aria-hidden className="absolute -bottom-1 left-0 right-0 h-3 bg-[var(--color-yellow)]/55 rounded-sm -z-0" />
          </span>
          ?
        </>
      }
      subtitle="Everyone who needs an Allo account. We'll email each one an invite link."
      onNext={filledRows >= 1 ? onNext : undefined}
      onBack={onBack}
      nextDisabled={filledRows < 1}
    >
      <TeamTable />
      <p className="text-[12px] text-[rgba(11,33,32,0.55)]">
        Tip: paste from a spreadsheet — first column name, then email, then
        mobile, then team.
      </p>
    </QShell>
  );
}
