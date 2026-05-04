"use client";

import { Check, X } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import { computeReadiness } from "@/lib/readiness";
import { cn } from "@/lib/utils";

export function ReadinessChecklist() {
  const { state } = useBuilder();
  const issues = computeReadiness(state);
  const failing = issues.filter((i) => !i.ok);
  if (failing.length === 0) return null;
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 space-y-1.5">
      <p className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
        ⚠ Almost ready — fix these first
      </p>
      <ul className="space-y-1">
        {issues.slice(0, 8).map((i, idx) => (
          <li
            key={idx}
            className={cn(
              "flex items-start gap-1.5 text-[12px]",
              i.ok ? "text-emerald-700" : "text-amber-900"
            )}
          >
            {i.ok ? (
              <Check className="size-3.5 mt-0.5 shrink-0" />
            ) : (
              <X className="size-3.5 mt-0.5 shrink-0" />
            )}
            <span>{i.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
