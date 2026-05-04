"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useBuilder } from "@/lib/store/builder-store";
import { expandSteps } from "@/lib/wizard/flow";
import { WizardProgress } from "./wizard-progress";
import { QIntro } from "./questions/q-intro";
import { QCustomer } from "./questions/q-customer";
import { QLineCount } from "./questions/q-line-count";
import { QLineDetails } from "./questions/q-line-details";
import { QLineBehavior } from "./questions/q-line-behavior";
import { QTeam } from "./questions/q-team";
import { QReview } from "./questions/q-review";

export function WizardShell() {
  const { state } = useBuilder();
  const [index, setIndex] = useState(0);
  const steps = useMemo(() => expandSteps(state), [state]);
  const current = steps[Math.min(index, steps.length - 1)];

  // Keep index in range when steps shrink (e.g. user changes phone count)
  useEffect(() => {
    if (index >= steps.length) setIndex(steps.length - 1);
  }, [steps.length, index]);

  const onNext = useCallback(() => setIndex((i) => Math.min(i + 1, steps.length - 1)), [steps.length]);
  const onBack = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border-brand)] bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1024px] flex items-center gap-3 px-4 sm:px-6 h-14">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-[13px] text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] transition-colors shrink-0"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Back to all directions</span>
          </Link>
          <div className="h-5 w-px bg-[var(--color-border-brand)] mx-1 hidden sm:block" />
          <span className="font-grotesque text-[15px] font-semibold tracking-tight text-[var(--color-green)]">
            Allo onboarding
          </span>
          <span className="hidden sm:inline text-[12px] text-[rgba(11,33,32,0.5)]">
            · setup wizard
          </span>
          <div className="flex-1" />
          {current.kind !== "intro" && (
            <WizardProgress total={steps.length - 1} current={index - 1} />
          )}
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {current.kind === "intro" && <QIntro onNext={onNext} />}
          {current.kind === "customer" && (
            <QCustomer onNext={onNext} onBack={onBack} />
          )}
          {current.kind === "line_count" && (
            <QLineCount onNext={onNext} onBack={onBack} />
          )}
          {current.kind === "line_details" && (
            <QLineDetails
              lineIndex={current.lineIndex!}
              onNext={onNext}
              onBack={onBack}
            />
          )}
          {current.kind === "line_behavior" && (
            <QLineBehavior
              lineIndex={current.lineIndex!}
              onNext={onNext}
              onBack={onBack}
            />
          )}
          {current.kind === "team" && (
            <QTeam onNext={onNext} onBack={onBack} />
          )}
          {current.kind === "review" && <QReview onBack={onBack} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
