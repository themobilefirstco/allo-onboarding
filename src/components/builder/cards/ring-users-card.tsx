"use client";

import { useState } from "react";
import { Phone, X, Plus, GripVertical } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useBuilder } from "@/lib/store/builder-store";
import type { RingUsersStep } from "@/lib/types";
import { FlowCard } from "../flow-card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  step: RingUsersStep;
}

export function RingUsersCard({ step }: Props) {
  const { state, dispatch } = useBuilder();
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");

  const members = step.memberIds
    .map((id) => state.team.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const candidates = state.team.filter(
    (m) =>
      !step.memberIds.includes(m.id) &&
      (query.trim() === "" ||
        m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.team.toLowerCase().includes(query.toLowerCase()))
  );

  function update(patch: Partial<RingUsersStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }

  function addExisting(id: string) {
    update({ memberIds: [...step.memberIds, id] });
    setPicking(false);
    setQuery("");
  }

  function quickAdd() {
    const trimmed = query.trim();
    if (!trimmed) return;
    const newId = uuidv4();
    dispatch({
      type: "add_member",
      member: { id: newId, name: trimmed, email: "", mobile: "", team: "" },
    });
    update({ memberIds: [...step.memberIds, newId] });
    setQuery("");
    setPicking(false);
  }

  function removeMember(id: string) {
    update({ memberIds: step.memberIds.filter((mid) => mid !== id) });
  }

  return (
    <FlowCard
      icon={Phone}
      title="Ring my team"
      tint="bg-emerald-50 text-emerald-700"
      aiDrafted={step.aiDrafted}
      onDelete={() => dispatch({ type: "delete_step", stepId: step.id })}
    >
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">
          Whose phone should ring?
        </p>
        <div className="rounded-md border border-border bg-secondary/40 divide-y divide-border">
          {members.length === 0 && !picking && (
            <p className="text-xs text-muted-foreground italic px-2.5 py-2">
              No one yet — click &quot;Add someone&quot; below.
            </p>
          )}
          {members.map((m, idx) => (
            <div key={m.id} className="flex items-center gap-2 px-2.5 py-1.5">
              {step.mode === "one_after_other" && (
                <>
                  <GripVertical className="size-3.5 text-muted-foreground/60" />
                  <span className="text-[10px] font-mono text-muted-foreground w-3">
                    {idx + 1}
                  </span>
                </>
              )}
              <span className="size-5 rounded-full bg-allo-dark text-white text-[10px] font-semibold inline-flex items-center justify-center">
                {m.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("") || "?"}
              </span>
              <span className="text-sm">{m.name || "(unnamed)"}</span>
              {m.team && (
                <span className="text-[11px] text-muted-foreground">({m.team})</span>
              )}
              <div className="flex-1" />
              <button
                onClick={() => removeMember(m.id)}
                className="text-muted-foreground/50 hover:text-destructive"
                aria-label="Remove from this step"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
          {!picking && (
            <button
              onClick={() => setPicking(true)}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-colors"
            >
              <Plus className="size-3.5" /> Add someone
            </button>
          )}
          {picking && (
            <div className="px-2 py-2 space-y-1.5">
              <Input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && candidates.length === 0) quickAdd();
                  if (e.key === "Escape") {
                    setPicking(false);
                    setQuery("");
                  }
                }}
                placeholder="Type a name…"
                className="h-7 text-xs"
              />
              {candidates.length > 0 && (
                <div className="rounded-md bg-white border border-border max-h-40 overflow-y-auto">
                  {candidates.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => addExisting(c.id)}
                      className="w-full text-left px-2 py-1.5 text-xs hover:bg-accent flex items-center gap-2"
                    >
                      <span className="size-4 rounded-full bg-allo-dark text-white text-[9px] font-semibold inline-flex items-center justify-center">
                        {c.name.charAt(0) || "?"}
                      </span>
                      <span>{c.name || "(unnamed)"}</span>
                      {c.team && (
                        <span className="text-muted-foreground">— {c.team}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
              {candidates.length === 0 && query.trim() && (
                <button
                  onClick={quickAdd}
                  className="w-full text-left px-2 py-1.5 text-xs rounded-md bg-allo-dark text-white hover:bg-allo-green"
                >
                  + Add &quot;{query.trim()}&quot; to the team
                </button>
              )}
              <button
                onClick={() => {
                  setPicking(false);
                  setQuery("");
                }}
                className="text-[11px] text-muted-foreground hover:text-foreground px-1"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">
          Who picks up first?
        </p>
        <div className="grid grid-cols-2 gap-2">
          <ModeButton
            active={step.mode === "all_at_once"}
            onClick={() => update({ mode: "all_at_once" })}
            label="Everyone at once"
            blurb="All phones ring together — first to answer wins."
          />
          <ModeButton
            active={step.mode === "one_after_other"}
            onClick={() => update({ mode: "one_after_other" })}
            label="One after the other"
            blurb="Try the first person, then the next…"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <p className="text-xs font-medium text-muted-foreground">Ring for</p>
        <Input
          type="number"
          value={step.durationSec}
          onChange={(e) => update({ durationSec: Number(e.target.value) || 0 })}
          className="h-7 w-16 text-xs text-center"
          min={5}
          max={120}
        />
        <span className="text-xs text-muted-foreground">
          seconds, then go to the next step
        </span>
      </div>
    </FlowCard>
  );
}

function ModeButton({
  active,
  onClick,
  label,
  blurb,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  blurb: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "text-left rounded-md border px-2.5 py-2 transition-colors",
        active
          ? "bg-allo-dark/[0.04] border-allo-dark/30"
          : "bg-white border-border hover:border-allo-dark/20"
      )}
    >
      <span className="block text-xs font-medium">{label}</span>
      <span className="block text-[11px] text-muted-foreground leading-snug mt-0.5">
        {blurb}
      </span>
    </button>
  );
}
