"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  total: number;
  current: number;
}

export function WizardProgress({ total, current }: Props) {
  return (
    <div className="inline-flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => {
        const past = i < current;
        const now = i === current;
        return (
          <span
            key={i}
            className={cn(
              "size-5 rounded-full inline-flex items-center justify-center text-[10px] font-grotesque font-semibold transition-colors",
              past && "bg-[var(--color-extra-highlight)] text-white",
              now && "bg-[var(--color-green)] text-white",
              !past && !now && "bg-[var(--color-grey)] text-[rgba(11,33,32,0.4)] border border-[var(--color-border-brand)]"
            )}
          >
            {past ? <Check className="size-2.5" /> : i + 1}
          </span>
        );
      })}
    </div>
  );
}
