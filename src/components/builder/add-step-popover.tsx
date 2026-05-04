"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Phone,
  AudioLines,
  PhoneForwarded,
  Voicemail,
  MessageSquareText,
  Clock3,
  Plus,
  Search,
} from "lucide-react";
import type { StepKind } from "@/lib/types";
import { STEP_LABEL, STEP_BLURB } from "@/lib/types";
import { cn } from "@/lib/utils";

const ITEMS: { kind: StepKind; icon: React.ElementType; tint: string }[] = [
  { kind: "ring_users", icon: Phone, tint: "bg-emerald-50 text-emerald-700" },
  { kind: "phone_menu", icon: AudioLines, tint: "bg-violet-50 text-violet-700" },
  { kind: "forward_outside", icon: PhoneForwarded, tint: "bg-amber-50 text-amber-700" },
  { kind: "voicemail", icon: Voicemail, tint: "bg-sky-50 text-sky-700" },
  { kind: "play_message", icon: MessageSquareText, tint: "bg-blue-50 text-blue-700" },
  { kind: "business_hours", icon: Clock3, tint: "bg-rose-50 text-rose-700" },
];

interface Props {
  trigger: "button" | "inline";
  label?: ReactNode;
  onPick: (kind: StepKind) => void;
  align?: "center" | "start";
  /** Controlled open state. If provided, internal state is ignored. */
  forceOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddStepPopover({
  trigger,
  label,
  onPick,
  align = "center",
  forceOpen,
  onOpenChange,
}: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = forceOpen ?? internalOpen;
  const setOpen = (v: boolean) => {
    if (forceOpen === undefined) setInternalOpen(v);
    onOpenChange?.(v);
  };
  const [filter, setFilter] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const filtered = ITEMS.filter((it) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (
      STEP_LABEL[it.kind].toLowerCase().includes(q) ||
      STEP_BLURB[it.kind].toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative inline-block" ref={ref}>
      {trigger === "inline" ? (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className={
            label
              ? "appearance-none bg-transparent border-0 p-0 m-0 cursor-pointer"
              : "inserter inline-flex items-center gap-1.5 rounded-full bg-white border border-[var(--color-border-brand)] px-3 py-1 text-xs font-medium text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] hover:border-[var(--color-extra-highlight)]/30 shadow-[var(--shadow-xxsmall)]"
          }
        >
          {label ?? (
            <>
              <Plus className="size-3.5" /> Add step
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="allo-button is-primary is-small"
        >
          <Plus className="size-4" /> {label ?? "Add the first step"}
        </button>
      )}

      {open && (
        <div
          className={cn(
            "absolute z-50 mt-2 w-[360px] rounded-xl border border-[var(--color-border-brand)] bg-popover shadow-[var(--shadow-large)] p-2",
            align === "center" ? "left-1/2 -translate-x-1/2" : "left-0"
          )}
        >
          <div className="flex items-center gap-2 px-2 py-1.5 border-b border-[var(--color-border-brand)] mb-1">
            <Search className="size-3.5 text-[rgba(11,33,32,0.5)]" />
            <input
              autoFocus
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search steps…"
              className="flex-1 text-sm bg-transparent focus:outline-none placeholder:text-[rgba(11,33,32,0.45)]"
            />
          </div>
          <div className="max-h-[320px] overflow-y-auto">
            {filtered.map((it) => {
              const Icon = it.icon;
              return (
                <button
                  key={it.kind}
                  type="button"
                  onClick={() => {
                    onPick(it.kind);
                    setOpen(false);
                    setFilter("");
                  }}
                  className="w-full text-left flex items-start gap-3 px-2 py-2 rounded-md hover:bg-[var(--color-extra-highlight-light)] transition-colors"
                >
                  <span
                    className={cn(
                      "shrink-0 mt-0.5 inline-flex items-center justify-center size-7 rounded-md",
                      it.tint
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium">
                      {STEP_LABEL[it.kind]}
                    </span>
                    <span className="block text-xs text-[rgba(11,33,32,0.55)] leading-snug">
                      {STEP_BLURB[it.kind]}
                    </span>
                  </span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-sm text-[rgba(11,33,32,0.55)] px-3 py-6 text-center">
                Nothing matches.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export const STEP_ICONS = ITEMS;
