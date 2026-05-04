"use client";

import { useState } from "react";
import { AudioLines, Plus, X, Volume2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useBuilder, emptyStep } from "@/lib/store/builder-store";
import type { PhoneMenuStep, StepKind } from "@/lib/types";
import { STEP_LABEL } from "@/lib/types";
import { FlowCard } from "../flow-card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  step: PhoneMenuStep;
}

export function PhoneMenuCard({ step }: Props) {
  const { state, dispatch, newStepId } = useBuilder();
  const [editingPrompt, setEditingPrompt] = useState(false);

  function update(patch: Partial<PhoneMenuStep>) {
    dispatch({ type: "update_step", stepId: step.id, patch });
  }

  function addOption() {
    const nextDigit = String(step.options.length + 1);
    update({
      options: [...step.options, { id: uuidv4(), digit: nextDigit, label: "" }],
    });
  }

  function removeOption(id: string) {
    update({ options: step.options.filter((o) => o.id !== id) });
  }

  function createBranch(optionId: string, kind: StepKind) {
    const id = newStepId();
    dispatch({ type: "add_step", step: emptyStep(kind, id) });
    dispatch({
      type: "set_menu_option_next",
      stepId: step.id,
      optionId,
      next: id,
    });
  }

  function setBranch(optionId: string, next: string | undefined) {
    dispatch({ type: "set_menu_option_next", stepId: step.id, optionId, next });
  }

  function nextOptions() {
    return Object.values(state.steps).filter((s) => s.id !== step.id);
  }

  return (
    <FlowCard
      icon={AudioLines}
      title="Phone menu (press 1, press 2…)"
      tint="bg-violet-50 text-violet-700"
      aiDrafted={step.aiDrafted}
      onDelete={() => dispatch({ type: "delete_step", stepId: step.id })}
    >
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">
          What does the caller hear?
        </p>
        {editingPrompt ? (
          <Textarea
            autoFocus
            value={step.prompt}
            onChange={(e) => update({ prompt: e.target.value })}
            onBlur={() => setEditingPrompt(false)}
            rows={3}
            className="text-sm"
          />
        ) : (
          <button
            onClick={() => setEditingPrompt(true)}
            className="block w-full text-left text-sm bg-secondary/40 border border-border rounded-md px-3 py-2 italic text-foreground/85 hover:bg-secondary/60"
          >
            “{step.prompt}”
          </button>
        )}
        <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
          <button
            type="button"
            onClick={() => {
              if (typeof window === "undefined") return;
              const synth = window.speechSynthesis;
              if (!synth) return;
              synth.cancel();
              const utter = new SpeechSynthesisUtterance(step.prompt);
              utter.rate = 0.95;
              synth.speak(utter);
            }}
            className="inline-flex items-center gap-1 hover:text-foreground"
            title="Hear the menu prompt with your browser's voice"
          >
            <Volume2 className="size-3" /> Listen
          </button>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">Options</p>
        <div className="rounded-md border border-border bg-secondary/40 divide-y divide-border">
          {step.options.map((opt) => (
            <div key={opt.id} className="flex items-center gap-2 px-2.5 py-1.5">
              <span className="text-[11px] font-mono text-muted-foreground">
                Press
              </span>
              <Input
                value={opt.digit}
                onChange={(e) =>
                  update({
                    options: step.options.map((o) =>
                      o.id === opt.id ? { ...o, digit: e.target.value.slice(0, 1) } : o
                    ),
                  })
                }
                className="h-7 w-10 text-xs text-center font-mono"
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
                placeholder="Department or reason…"
                className="h-7 text-xs flex-1 min-w-0"
              />
              <span className="text-[11px] text-muted-foreground">→</span>
              <BranchPicker
                value={opt.next}
                stepsList={nextOptions()}
                onSetExisting={(id) => setBranch(opt.id, id)}
                onCreateNew={(kind) => createBranch(opt.id, kind)}
                onClear={() => setBranch(opt.id, undefined)}
              />
              <button
                onClick={() => removeOption(opt.id)}
                className="text-muted-foreground/50 hover:text-destructive"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
          <button
            onClick={addOption}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-colors"
          >
            <Plus className="size-3.5" /> Add an option
          </button>
        </div>
      </div>

      <div className="text-[11px] text-muted-foreground">
        If they don&apos;t press anything, the call goes to{" "}
        <BranchPicker
          value={step.fallback}
          stepsList={nextOptions()}
          onSetExisting={(id) =>
            dispatch({ type: "set_menu_fallback", stepId: step.id, next: id })
          }
          onCreateNew={(kind) => {
            const id = newStepId();
            dispatch({ type: "add_step", step: emptyStep(kind, id) });
            dispatch({ type: "set_menu_fallback", stepId: step.id, next: id });
          }}
          onClear={() =>
            dispatch({ type: "set_menu_fallback", stepId: step.id, next: undefined })
          }
        />
      </div>
    </FlowCard>
  );
}

function BranchPicker({
  value,
  stepsList,
  onSetExisting,
  onCreateNew,
  onClear,
}: {
  value: string | undefined;
  stepsList: { id: string; kind: StepKind }[];
  onSetExisting: (id: string) => void;
  onCreateNew: (kind: StepKind) => void;
  onClear: () => void;
}) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) => {
        const v = e.target.value;
        if (v === "") onClear();
        else if (v.startsWith("new:")) onCreateNew(v.slice(4) as StepKind);
        else onSetExisting(v);
      }}
      className="h-7 rounded border border-input bg-white text-[11px] px-1.5 max-w-[160px]"
    >
      <option value="">— pick a step —</option>
      {stepsList.length > 0 && (
        <optgroup label="Existing">
          {stepsList.map((s) => (
            <option key={s.id} value={s.id}>
              {STEP_LABEL[s.kind]}
            </option>
          ))}
        </optgroup>
      )}
      <optgroup label="Create new">
        <option value="new:ring_users">+ Ring my team</option>
        <option value="new:forward_outside">+ Forward outside</option>
        <option value="new:voicemail">+ Voicemail</option>
        <option value="new:play_message">+ Play a message</option>
      </optgroup>
    </select>
  );
}
