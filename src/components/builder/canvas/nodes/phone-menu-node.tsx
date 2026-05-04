"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { AudioLines, Plus, X, Volume2, ArrowRight } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useState } from "react";
import { useBuilder, emptyStep } from "@/lib/store/builder-store";
import type { FlowStep, PhoneMenuStep, StepKind } from "@/lib/types";
import { STEP_LABEL } from "@/lib/types";
import { NodeShell } from "../node-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function PhoneMenuNode({ data }: NodeProps) {
  const step = (data as { step: PhoneMenuStep }).step;
  const { state, dispatch, newStepId } = useBuilder();
  const [editingPrompt, setEditingPrompt] = useState(false);

  function update(patch: Partial<PhoneMenuStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }

  function addOption() {
    const nextDigit = String(step.options.length + 1);
    update({
      options: [
        ...step.options,
        { id: uuidv4(), digit: nextDigit, label: "" },
      ],
    });
  }

  function listen() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(step.prompt);
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  // All other steps in the same flow that this menu can route to (excluding self)
  const otherSteps = Object.values(state.steps).filter((s) => s.id !== step.id);

  function setOptionTarget(optId: string, value: string) {
    if (value === "") {
      dispatch({
        type: "set_menu_option_next",
        stepId: step.id,
        optionId: optId,
        next: undefined,
      });
    } else if (value.startsWith("new:")) {
      const kind = value.slice(4) as StepKind;
      const id = newStepId();
      dispatch({ type: "add_step", step: emptyStep(kind, id) });
      dispatch({
        type: "set_menu_option_next",
        stepId: step.id,
        optionId: optId,
        next: id,
      });
    } else {
      dispatch({
        type: "set_menu_option_next",
        stepId: step.id,
        optionId: optId,
        next: value,
      });
    }
  }

  function setFallback(value: string) {
    if (value === "") {
      dispatch({
        type: "set_menu_fallback",
        stepId: step.id,
        next: undefined,
      });
    } else if (value.startsWith("new:")) {
      const kind = value.slice(4) as StepKind;
      const id = newStepId();
      dispatch({ type: "add_step", step: emptyStep(kind, id) });
      dispatch({
        type: "set_menu_fallback",
        stepId: step.id,
        next: id,
      });
    } else {
      dispatch({ type: "set_menu_fallback", stepId: step.id, next: value });
    }
  }

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <NodeShell
        kind="phone_menu"
        icon={AudioLines}
        caption="PHONE MENU"
        stepId={step.id}
        aiDrafted={step.aiDrafted}
      >
        {editingPrompt ? (
          <Textarea
            autoFocus
            value={step.prompt}
            onChange={(e) => update({ prompt: e.target.value })}
            onBlur={() => setEditingPrompt(false)}
            rows={3}
            className="text-[12px]"
          />
        ) : (
          <button
            onClick={() => setEditingPrompt(true)}
            className="block w-full text-left text-[12px] bg-[var(--color-grey)] border border-[var(--color-border-brand)] rounded px-2.5 py-1.5 italic text-[rgba(11,33,32,0.78)] hover:border-[var(--color-extra-highlight)]/30 leading-snug"
          >
            “{step.prompt}”
          </button>
        )}
        <button
          onClick={listen}
          className="text-[10px] text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] inline-flex items-center gap-1 -mt-1"
        >
          <Volume2 className="size-2.5" /> Listen
        </button>

        <div className="rounded-md border border-[var(--color-border-brand)] bg-[var(--color-grey)] divide-y divide-[var(--color-border-brand)]">
          {step.options.map((opt) => (
            <div key={opt.id} className="px-2 py-1.5 space-y-1.5 relative">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-medium text-[rgba(11,33,32,0.5)]">
                  Press
                </span>
                <Input
                  value={opt.digit}
                  onChange={(e) =>
                    update({
                      options: step.options.map((o) =>
                        o.id === opt.id
                          ? { ...o, digit: e.target.value.slice(0, 1) }
                          : o
                      ),
                    })
                  }
                  className="h-6 w-7 text-[11px] text-center font-mono"
                />
                <Input
                  value={opt.label}
                  onChange={(e) =>
                    update({
                      options: step.options.map((o) =>
                        o.id === opt.id ? { ...o, label: e.target.value } : o
                      ),
                    })
                  }
                  placeholder="Department"
                  className="h-6 text-[11px] flex-1 min-w-0"
                />
                <button
                  onClick={() =>
                    update({
                      options: step.options.filter((o) => o.id !== opt.id),
                    })
                  }
                  className="text-[rgba(11,33,32,0.35)] hover:text-[var(--destructive)]"
                  aria-label="Remove option"
                >
                  <X className="size-3" />
                </button>
              </div>
              <div className="flex items-center gap-1.5 pl-[34px]">
                <ArrowRight className="size-2.5 text-[rgba(11,33,32,0.4)]" />
                <BranchPicker
                  value={opt.next}
                  steps={otherSteps}
                  onChange={(v) => setOptionTarget(opt.id, v)}
                />
              </div>
            </div>
          ))}
          <button
            onClick={addOption}
            className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-[rgba(11,33,32,0.55)] hover:text-[var(--color-green)] hover:bg-[var(--color-extra-highlight-light)] transition-colors"
          >
            <Plus className="size-3" /> Add an option
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[rgba(11,33,32,0.6)]">
          <span>If no input,</span>
          <BranchPicker
            value={step.fallback}
            steps={otherSteps}
            onChange={setFallback}
          />
        </div>
      </NodeShell>
      {/* Output handles distributed along the bottom edge so wires don't cross.
          Order: option 1 → option N → fallback (rightmost). */}
      {step.options.map((opt, idx) => {
        const total = step.options.length + 1; // + fallback
        const pct = ((idx + 1) / (total + 1)) * 100;
        return (
          <Handle
            key={opt.id}
            type="source"
            position={Position.Bottom}
            id={`opt-${opt.id}`}
            style={{ left: `${pct}%` }}
          />
        );
      })}
      <Handle
        type="source"
        position={Position.Bottom}
        id="fallback"
        style={{ left: `${((step.options.length + 1) / (step.options.length + 2)) * 100}%` }}
      />
    </>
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
              {summarize(s) ? ` · ${summarize(s)}` : ""}
            </option>
          ))}
        </optgroup>
      )}
      <optgroup label="Create new">
        <option value="new:ring_users">+ Ring my team</option>
        <option value="new:forward_outside">+ Forward to another number</option>
        <option value="new:voicemail">+ Voicemail</option>
        <option value="new:play_message">+ Play a message</option>
      </optgroup>
    </select>
  );
}

function summarize(s: FlowStep): string {
  switch (s.kind) {
    case "ring_users":
      return s.memberIds.length === 0
        ? "no one"
        : `${s.memberIds.length} ${s.memberIds.length === 1 ? "person" : "people"}`;
    case "forward_outside":
      return s.label || s.phoneNumber || "";
    case "voicemail":
      return s.notifyEmail || "";
    case "play_message":
      return s.message.slice(0, 22) + (s.message.length > 22 ? "…" : "");
    default:
      return "";
  }
}
