"use client";

import { Sparkles, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Props {
  icon: React.ElementType;
  title: string;
  tint: string;
  aiDrafted?: boolean;
  onDelete?: () => void;
  children: React.ReactNode;
  className?: string;
}

export function FlowCard({
  icon: Icon,
  title,
  tint,
  aiDrafted,
  onDelete,
  children,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "step-card bg-white border border-border rounded-2xl shadow-[0_1px_2px_0_rgba(0,0,0,0.03)] overflow-hidden",
        className
      )}
    >
      <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-2.5 border-b border-border/60">
        <span className={cn("inline-flex items-center justify-center size-7 rounded-md", tint)}>
          <Icon className="size-4" />
        </span>
        <span className="text-sm font-semibold tracking-tight">{title}</span>
        {aiDrafted && (
          <Badge variant="ai" className="ml-1">
            <Sparkles className="size-3" /> AI draft
          </Badge>
        )}
        <div className="flex-1" />
        {onDelete && (
          <button
            onClick={onDelete}
            className="text-muted-foreground/60 hover:text-destructive p-1 rounded-md hover:bg-destructive/5 transition-colors"
            aria-label="Delete step"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>
      <div className="px-4 py-3.5 space-y-3.5">{children}</div>
    </div>
  );
}
