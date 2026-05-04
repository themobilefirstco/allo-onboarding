"use client";

import { useState } from "react";
import { Phone, Plus, Pencil, X, Check } from "lucide-react";
import { useBuilder, newNumberLine } from "@/lib/store/builder-store";
import type { NumberLine } from "@/lib/types";
import { cn } from "@/lib/utils";

export function NumbersBar() {
  const { state, dispatch } = useBuilder();
  const [editingId, setEditingId] = useState<string | null>(null);

  function addNumber() {
    const next = newNumberLine(`Line ${state.numbers.length + 1}`);
    dispatch({ type: "add_number", number: next });
    setEditingId(next.id);
  }

  return (
    <div className="rounded-2xl bg-white border border-border p-3.5">
      <div className="flex items-baseline justify-between mb-2.5">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          Phone numbers on this account
        </p>
        <span className="text-[11px] text-muted-foreground">
          {state.numbers.length} line{state.numbers.length === 1 ? "" : "s"} ·
          edit any to change its flow below
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {state.numbers.map((n) => (
          <NumberChip
            key={n.id}
            number={n}
            active={state.activeNumberId === n.id}
            editing={editingId === n.id}
            onSelect={() => dispatch({ type: "select_number", numberId: n.id })}
            onStartEdit={() => setEditingId(n.id)}
            onStopEdit={() => setEditingId(null)}
            onPatch={(patch) =>
              dispatch({ type: "update_number", numberId: n.id, patch })
            }
            onDelete={() =>
              dispatch({ type: "delete_number", numberId: n.id })
            }
            canDelete={state.numbers.length > 1}
          />
        ))}
        <button
          onClick={addNumber}
          className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-allo-dark/30 hover:text-foreground transition-colors"
        >
          <Plus className="size-3.5" /> Add a number
        </button>
      </div>
    </div>
  );
}

function NumberChip({
  number,
  active,
  editing,
  onSelect,
  onStartEdit,
  onStopEdit,
  onPatch,
  onDelete,
  canDelete,
}: {
  number: NumberLine;
  active: boolean;
  editing: boolean;
  onSelect: () => void;
  onStartEdit: () => void;
  onStopEdit: () => void;
  onPatch: (patch: Partial<NumberLine>) => void;
  onDelete: () => void;
  canDelete: boolean;
}) {
  if (editing) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1 rounded-full border bg-white px-2 py-1.5 text-xs shadow-sm",
          "border-allo-dark/30"
        )}
      >
        <input
          autoFocus
          value={number.label}
          onChange={(e) => onPatch({ label: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter") onStopEdit();
            if (e.key === "Escape") onStopEdit();
          }}
          placeholder="Label"
          className="w-24 bg-transparent text-xs font-medium focus:outline-none"
        />
        <span className="text-muted-foreground/40">·</span>
        <input
          value={number.e164}
          onChange={(e) => onPatch({ e164: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter") onStopEdit();
          }}
          placeholder="+1 (415) …"
          className="w-32 bg-transparent text-xs font-mono focus:outline-none"
        />
        <button
          onClick={onStopEdit}
          className="ml-1 inline-flex size-5 items-center justify-center rounded-full bg-allo-dark text-white hover:bg-allo-green"
          aria-label="Done"
        >
          <Check className="size-3" />
        </button>
        {canDelete && (
          <button
            onClick={() => {
              if (confirm(`Remove "${number.label || "this line"}"?`)) onDelete();
            }}
            className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
            aria-label="Delete"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    );
  }
  return (
    <button
      onClick={onSelect}
      onDoubleClick={onStartEdit}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-xs transition-colors",
        active
          ? "border-allo-dark/40 bg-allo-dark/[0.04] text-foreground shadow-sm"
          : "border-border text-muted-foreground hover:text-foreground hover:border-allo-dark/20"
      )}
    >
      <Phone
        className={cn(
          "size-3.5",
          active ? "text-allo-dark" : "text-muted-foreground/60"
        )}
      />
      <span className="font-medium">{number.label || "Untitled"}</span>
      <span className="font-mono text-muted-foreground">
        {number.e164 || "—"}
      </span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onStartEdit();
        }}
        className="text-muted-foreground/40 hover:text-foreground"
        aria-label="Rename"
      >
        <Pencil className="size-3" />
      </button>
    </button>
  );
}
