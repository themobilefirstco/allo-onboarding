"use client";

import { useBuilder, newNumberLine } from "@/lib/store/builder-store";
import { QShell } from "../q-shell";
import { cn } from "@/lib/utils";

const COUNTS = [1, 2, 3, 4, 5];

export function QLineCount({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { state, dispatch } = useBuilder();
  const current = state.numbers.length;

  function setCount(n: number) {
    if (n === current) return;
    if (n > current) {
      // add
      for (let i = 0; i < n - current; i++) {
        dispatch({
          type: "add_number",
          number: newNumberLine(`Line ${current + i + 1}`),
        });
      }
    } else {
      // remove last (n - current is negative)
      const toRemove = state.numbers.slice(n);
      for (const num of toRemove) {
        dispatch({ type: "delete_number", numberId: num.id });
      }
    }
  }

  return (
    <QShell
      eyebrow="Step 2"
      title={
        <>
          How many phone lines does{" "}
          <span className="relative inline-block">
            <span className="relative z-10">{state.customerName || "this customer"}</span>
            <span aria-hidden className="absolute -bottom-1 left-0 right-0 h-3 bg-[var(--color-yellow)]/55 rounded-sm -z-0" />
          </span>{" "}
          want?
        </>
      }
      subtitle="Each line gets its own behavior — main line for reservations, second line for delivery, etc."
      onNext={current >= 1 ? onNext : undefined}
      onBack={onBack}
      nextDisabled={current < 1}
    >
      <div className="flex flex-wrap gap-3">
        {COUNTS.map((n) => (
          <button
            key={n}
            onClick={() => setCount(n)}
            className={cn(
              "size-16 rounded-2xl border-2 inline-flex items-center justify-center font-grotesque text-[24px] font-semibold transition-all",
              current === n
                ? "bg-[var(--color-green)] text-white border-[var(--color-green)] shadow-[var(--shadow-medium)] -translate-y-0.5"
                : "bg-white border-[var(--color-border-brand)] text-[rgba(11,33,32,0.55)] hover:border-[var(--color-extra-highlight)]/40 hover:text-[var(--color-green)]"
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="text-[12px] text-[rgba(11,33,32,0.5)]">
        Need more than 5? You can add them in the next step.
      </p>
    </QShell>
  );
}
