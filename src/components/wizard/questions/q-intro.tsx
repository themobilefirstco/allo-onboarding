"use client";

import { Sparkles } from "lucide-react";
import { QShell } from "../q-shell";

export function QIntro({ onNext }: { onNext: () => void }) {
  return (
    <QShell
      eyebrow={
        <span>
          <Sparkles className="size-3 inline -mt-0.5 mr-1 text-[var(--color-yellow)]" />
          Allo onboarding · Direction C · Wizard
        </span>
      }
      title={
        <>
          Let&apos;s set up Allo for your customer.{" "}
          <span className="text-[rgba(11,33,32,0.4)] font-normal">
            Takes about 3 minutes.
          </span>
        </>
      }
      subtitle="One question at a time. We'll send the setup to our onboarding team at the end — they'll have your customer live within 24 hours."
      onNext={onNext}
      showBack={false}
      nextLabel="Begin"
    >
      <ul className="space-y-2 text-[14px] text-[rgba(11,33,32,0.7)]">
        <Bullet>You&apos;ll need: customer&apos;s name, phone numbers, team list.</Bullet>
        <Bullet>If you&apos;re sharing on a Meet, the customer can co-edit on the same URL.</Bullet>
        <Bullet>Autosaves as you type. Press <kbd>↩</kbd> to continue, <kbd>⌫</kbd> to go back.</Bullet>
      </ul>
    </QShell>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="text-[var(--color-extra-highlight)] mt-0.5">✓</span>
      <span>{children}</span>
    </li>
  );
}
