"use client";

import { Sparkles, Trash2, GripVertical } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import { cn } from "@/lib/utils";

const TINTS: Record<string, { bar: string; chip: string }> = {
  ring_users: { bar: "bg-[var(--color-tag-emerald)]", chip: "bg-[var(--color-tag-emerald-bg)] text-[var(--color-tag-emerald)]" },
  phone_menu: { bar: "bg-[var(--color-tag-violet)]", chip: "bg-[var(--color-tag-violet-bg)] text-[var(--color-tag-violet)]" },
  forward_outside: { bar: "bg-[var(--color-tag-amber)]", chip: "bg-[var(--color-tag-amber-bg)] text-[var(--color-tag-amber)]" },
  voicemail: { bar: "bg-[var(--color-tag-sky)]", chip: "bg-[var(--color-tag-sky-bg)] text-[var(--color-tag-sky)]" },
  play_message: { bar: "bg-[var(--color-tag-blue)]", chip: "bg-[var(--color-tag-blue-bg)] text-[var(--color-tag-blue)]" },
  business_hours: { bar: "bg-[var(--color-tag-rose)]", chip: "bg-[var(--color-tag-rose-bg)] text-[var(--color-tag-rose)]" },
};

interface Props {
  kind: keyof typeof TINTS;
  icon: React.ElementType;
  caption: string;
  stepId: string;
  aiDrafted?: boolean;
  children: React.ReactNode;
}

export function NodeShell({ kind, icon: Icon, caption, stepId, aiDrafted, children }: Props) {
  const { dispatch } = useBuilder();
  const tint = TINTS[kind];
  return (
    <div
      className="surface-card step-card overflow-hidden"
      style={{ width: 320 }}
    >
      <div className={cn("h-1.5 w-full", tint.bar)} />
      <div className="node-drag-handle px-4 pt-3 pb-2.5 flex items-center gap-2 group/header">
        <GripVertical className="size-3 text-[rgba(11,33,32,0.25)] group-hover/header:text-[rgba(11,33,32,0.55)] transition-colors -ml-1" />
        <span className={cn("inline-flex items-center justify-center size-6 rounded-md", tint.chip)}>
          <Icon className="size-3.5" />
        </span>
        <span className="heading-style-cap !text-[10px] !tracking-[0.16em]">{caption}</span>
        {aiDrafted && (
          <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-[var(--color-yellow)]/30 px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-green)]">
            <Sparkles className="size-2.5" /> AI
          </span>
        )}
        <div className="flex-1" />
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: "delete_step", stepId });
          }}
          className="text-[rgba(11,33,32,0.35)] hover:text-[var(--destructive)] p-1 rounded-md hover:bg-[rgba(237,56,33,0.06)] transition-colors"
          aria-label="Delete step"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
      <div className="px-4 pb-3.5 pt-1 space-y-2.5">{children}</div>
    </div>
  );
}
