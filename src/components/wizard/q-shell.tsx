"use client";

import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  showNext?: boolean;
  showBack?: boolean;
  isSubmitting?: boolean;
}

export function QShell({
  eyebrow,
  title,
  subtitle,
  children,
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled = false,
  showNext = true,
  showBack = true,
  isSubmitting = false,
}: Props) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col px-4 sm:px-6 pt-10 pb-32">
        <div className="w-full max-w-[640px] mx-auto flex-1">
          {showBack && onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-[13px] text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] transition-colors mb-6"
            >
              <ArrowLeft className="size-3.5" /> Back
            </button>
          )}
          {eyebrow && <p className="heading-style-cap mb-3">{eyebrow}</p>}
          <h1 className="heading-style-h2_v2 mb-2">{title}</h1>
          {subtitle && (
            <p className="text-size-medium text-[rgba(11,33,32,0.65)] mb-8">
              {subtitle}
            </p>
          )}
          <div className="space-y-6">{children}</div>
        </div>
      </div>

      {showNext && onNext && (
        <div className="fixed bottom-0 inset-x-0 border-t border-[var(--color-border-brand)] bg-white/85 backdrop-blur-md z-30">
          <div className="mx-auto max-w-[640px] flex items-center justify-end gap-2 px-4 sm:px-6 py-4">
            <span className="text-[11px] text-[rgba(11,33,32,0.45)] mr-auto hidden sm:inline">
              <kbd className="font-mono px-1.5 py-0.5 border border-[var(--color-border-brand)] rounded bg-white text-[10px]">↩</kbd>{" "}
              to continue
            </span>
            <button
              onClick={onNext}
              disabled={nextDisabled || isSubmitting}
              className="super-button text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 min-w-[140px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Working…
                </>
              ) : (
                <>
                  {nextLabel}
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
