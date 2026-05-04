"use client";

import { useEffect, useRef } from "react";
import { useBuilder } from "@/lib/store/builder-store";
import { QShell } from "../q-shell";
import { isValidPhone } from "@/lib/validators";

export function QLineDetails({
  lineIndex,
  onNext,
  onBack,
}: {
  lineIndex: number;
  onNext: () => void;
  onBack: () => void;
}) {
  const { state, dispatch } = useBuilder();
  const number = state.numbers[lineIndex];
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, [lineIndex]);

  if (!number) return null;

  const ready =
    number.label.trim().length > 0 &&
    number.e164.trim().length > 0 &&
    isValidPhone(number.e164);

  return (
    <QShell
      eyebrow={`Line ${lineIndex + 1} of ${state.numbers.length}`}
      title={
        <>
          Tell us about line{" "}
          <span className="font-grotesque font-bold tabular">
            #{lineIndex + 1}
          </span>
          .
        </>
      }
      subtitle="A short label for what it's used for, and the phone number that customers dial."
      onNext={ready ? onNext : undefined}
      onBack={onBack}
      nextDisabled={!ready}
    >
      <div>
        <label className="heading-style-cap mb-2 block">Label</label>
        <input
          ref={ref}
          value={number.label}
          onChange={(e) =>
            dispatch({
              type: "update_number",
              numberId: number.id,
              patch: { label: e.target.value },
            })
          }
          placeholder="e.g. Main line, Reservations, After-hours"
          className="w-full text-[18px] font-grotesque bg-transparent border-0 border-b-2 border-[var(--color-border-brand)] focus:border-[var(--color-extra-highlight)] focus:outline-none px-0 py-1.5 transition-colors placeholder:text-[rgba(11,33,32,0.25)]"
        />
      </div>
      <div>
        <label className="heading-style-cap mb-2 block">Phone number</label>
        <input
          value={number.e164}
          onChange={(e) =>
            dispatch({
              type: "update_number",
              numberId: number.id,
              patch: { e164: e.target.value },
            })
          }
          onKeyDown={(e) => {
            if (e.key === "Enter" && ready) onNext();
          }}
          placeholder="+1 (415) 555-0100"
          inputMode="tel"
          className="w-full text-[18px] font-mono bg-transparent border-0 border-b-2 border-[var(--color-border-brand)] focus:border-[var(--color-extra-highlight)] focus:outline-none px-0 py-1.5 transition-colors placeholder:text-[rgba(11,33,32,0.25)]"
        />
        {number.e164.trim() && !isValidPhone(number.e164) && (
          <p className="text-[12px] text-[var(--destructive)] mt-1.5">
            Use international format with country code (e.g. +1 (415) 555-0100).
          </p>
        )}
      </div>
    </QShell>
  );
}
