"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Phone, X, Plus, ArrowRight } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useState } from "react";
import { useBuilder, emptyStep } from "@/lib/store/builder-store";
import type { FlowStep, RingUsersStep, StepKind } from "@/lib/types";
import { STEP_LABEL } from "@/lib/types";
import { NodeShell } from "../node-shell";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function RingUsersNode({ data }: NodeProps) {
  const step = (data as { step: RingUsersStep }).step;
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
        m.name.toLowerCase().includes(query.toLowerCase()))
  );

  function update(patch: Partial<RingUsersStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }

  const otherSteps = Object.values(state.steps).filter((s) => s.id !== step.id);

  function setMissedTarget(value: string) {
    if (value === "") {
      dispatch({ type: "set_next", stepId: step.id, next: undefined });
    } else if (value.startsWith("new:")) {
      const kind = value.slice(4) as StepKind;
      const newId = uuidv4();
      dispatch({ type: "add_step", step: emptyStep(kind, newId) });
      dispatch({ type: "set_next", stepId: step.id, next: newId });
    } else {
      dispatch({ type: "set_next", stepId: step.id, next: value });
    }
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

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <NodeShell
        kind="ring_users"
        icon={Phone}
        caption="RING MY TEAM"
        stepId={step.id}
        aiDrafted={step.aiDrafted}
      >
        <div className="rounded-md border border-[var(--color-border-brand)] bg-[var(--color-grey)] divide-y divide-[var(--color-border-brand)]">
          {members.length === 0 && !picking && (
            <p className="text-[11px] text-[rgba(11,33,32,0.5)] italic px-2.5 py-1.5">
              No one yet — click below to add.
            </p>
          )}
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-2 px-2.5 py-1.5">
              <span className="size-5 rounded-full bg-[var(--color-green)] text-white text-[9px] font-semibold inline-flex items-center justify-center">
                {m.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("") || "?"}
              </span>
              <span className="text-[13px] truncate flex-1 min-w-0">{m.name || "(unnamed)"}</span>
              {m.team && (
                <span className="text-[10px] text-[rgba(11,33,32,0.45)]">{m.team}</span>
              )}
              <button
                onClick={() =>
                  update({
                    memberIds: step.memberIds.filter((mid) => mid !== m.id),
                  })
                }
                className="text-[rgba(11,33,32,0.35)] hover:text-[var(--destructive)]"
                aria-label="Remove"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
          {!picking ? (
            <button
              onClick={() => setPicking(true)}
              className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] hover:bg-[var(--color-extra-highlight-light)] transition-colors"
            >
              <Plus className="size-3" /> Add someone
            </button>
          ) : (
            <div className="px-2 py-1.5 space-y-1">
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
                className="h-7 text-[11px]"
              />
              {candidates.length > 0 && (
                <div className="rounded bg-white border border-[var(--color-border-brand)] max-h-32 overflow-y-auto">
                  {candidates.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        update({ memberIds: [...step.memberIds, c.id] });
                        setPicking(false);
                        setQuery("");
                      }}
                      className="w-full text-left px-2 py-1 text-[11px] hover:bg-[var(--color-extra-highlight-light)]"
                    >
                      {c.name || "(unnamed)"}
                      {c.team && (
                        <span className="text-[rgba(11,33,32,0.45)]"> · {c.team}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
              {candidates.length === 0 && query.trim() && (
                <button
                  onClick={quickAdd}
                  className="w-full text-left px-2 py-1 text-[11px] rounded bg-[var(--color-green)] text-white hover:opacity-90"
                >
                  + Add &quot;{query.trim()}&quot;
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <ModeButton
            active={step.mode === "all_at_once"}
            onClick={() => update({ mode: "all_at_once" })}
            label="Everyone at once"
          />
          <ModeButton
            active={step.mode === "one_after_other"}
            onClick={() => update({ mode: "one_after_other" })}
            label="One after the other"
          />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[rgba(11,33,32,0.6)]">
          Ring for
          <Input
            type="number"
            value={step.durationSec}
            onChange={(e) => update({ durationSec: Number(e.target.value) || 0 })}
            className="h-6 w-12 text-[11px] text-center tabular"
            min={5}
            max={120}
          />
          seconds
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[rgba(11,33,32,0.6)] pt-1 border-t border-[var(--color-border-brand)]">
          <ArrowRight className="size-2.5 text-[rgba(11,33,32,0.4)]" />
          <span>If nobody picks up,</span>
          <BranchPicker
            value={step.next}
            steps={otherSteps}
            onChange={setMissedTarget}
          />
        </div>
      </NodeShell>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}

function ModeButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded border px-2 py-1.5 text-[11px] text-left transition-colors leading-tight",
        active
          ? "bg-[var(--color-extra-highlight-light)] border-[var(--color-extra-highlight)]/30 text-[var(--color-green)] font-medium"
          : "bg-white border-[var(--color-border-brand)] text-[rgba(11,33,32,0.6)] hover:border-[var(--color-extra-highlight)]/30"
      )}
    >
      {label}
    </button>
  );
}

function BranchPicker({
  value,
  steps,
  onChange,
}: {
  value: string | undefined;
  steps: FlowStep[];
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="flex-1 min-w-0 h-6 rounded border border-[var(--color-border-brand)] bg-white px-1.5 text-[11px] focus:outline-none focus:ring-2 focus:ring-[var(--color-extra-highlight)]/30"
    >
      <option value="">— pick a step —</option>
      {steps.length > 0 && (
        <optgroup label="Existing">
          {steps.map((s) => (
            <option key={s.id} value={s.id}>
              {STEP_LABEL[s.kind]}
            </option>
          ))}
        </optgroup>
      )}
      <optgroup label="Create new">
        <option value="new:voicemail">+ Voicemail</option>
        <option value="new:forward_outside">+ Forward to another number</option>
        <option value="new:play_message">+ Play a message</option>
      </optgroup>
    </select>
  );
}
