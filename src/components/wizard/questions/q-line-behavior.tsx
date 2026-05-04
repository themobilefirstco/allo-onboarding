"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  Phone,
  AudioLines,
  Voicemail,
  PhoneForwarded,
  X,
  Plus,
} from "lucide-react";
import { useBuilder, emptyStep } from "@/lib/store/builder-store";
import { QShell } from "../q-shell";
import { cn } from "@/lib/utils";
import type {
  FlowStep,
  RingUsersStep,
  ForwardOutsideStep,
  VoicemailStep,
  PhoneMenuStep,
} from "@/lib/types";

type Choice = "ring_users" | "phone_menu" | "voicemail" | "forward_outside";

const CHOICES: {
  kind: Choice;
  icon: React.ElementType;
  label: string;
  blurb: string;
  tint: string;
}[] = [
  {
    kind: "ring_users",
    icon: Phone,
    label: "Ring my team",
    blurb: "One or more people's phones ring",
    tint: "bg-[var(--color-tag-emerald-bg)] text-[var(--color-tag-emerald)]",
  },
  {
    kind: "phone_menu",
    icon: AudioLines,
    label: "Phone menu",
    blurb: "Caller picks (press 1, press 2…)",
    tint: "bg-[var(--color-tag-violet-bg)] text-[var(--color-tag-violet)]",
  },
  {
    kind: "voicemail",
    icon: Voicemail,
    label: "Voicemail",
    blurb: "Take a message",
    tint: "bg-[var(--color-tag-sky-bg)] text-[var(--color-tag-sky)]",
  },
  {
    kind: "forward_outside",
    icon: PhoneForwarded,
    label: "Forward",
    blurb: "Send to another number",
    tint: "bg-[var(--color-tag-amber-bg)] text-[var(--color-tag-amber)]",
  },
];

export function QLineBehavior({
  lineIndex,
  onNext,
  onBack,
}: {
  lineIndex: number;
  onNext: () => void;
  onBack: () => void;
}) {
  const { state, dispatch, newStepId } = useBuilder();
  const number = state.numbers[lineIndex];
  const root = number?.rootStepId ? state.steps[number.rootStepId] : undefined;
  const currentChoice: Choice | null = root
    ? root.kind === "phone_menu" ||
      root.kind === "ring_users" ||
      root.kind === "voicemail" ||
      root.kind === "forward_outside"
      ? root.kind
      : null
    : null;

  function setChoice(kind: Choice) {
    if (!number) return;
    // Always create fresh steps when the choice changes; old steps persist (orphaned) for simplicity
    if (kind === "ring_users") {
      const ringId = newStepId();
      const vmId = newStepId();
      dispatch({
        type: "add_step",
        step: {
          id: vmId,
          kind: "voicemail",
          greeting: "Sorry we missed you. Leave us a message.",
          notifyEmail: "",
        } as VoicemailStep,
      });
      dispatch({
        type: "add_step",
        step: {
          id: ringId,
          kind: "ring_users",
          memberIds: [],
          mode: "all_at_once",
          durationSec: 30,
          next: vmId,
        } as RingUsersStep,
      });
      dispatch({ type: "set_root", numberId: number.id, stepId: ringId });
    } else if (kind === "voicemail") {
      const id = newStepId();
      dispatch({ type: "add_step", step: emptyStep("voicemail", id) });
      dispatch({ type: "set_root", numberId: number.id, stepId: id });
    } else if (kind === "forward_outside") {
      const id = newStepId();
      dispatch({ type: "add_step", step: emptyStep("forward_outside", id) });
      dispatch({ type: "set_root", numberId: number.id, stepId: id });
    } else if (kind === "phone_menu") {
      const ringId = newStepId();
      const vmId = newStepId();
      dispatch({
        type: "add_step",
        step: {
          id: vmId,
          kind: "voicemail",
          greeting: "Sorry we missed you.",
          notifyEmail: "",
        } as VoicemailStep,
      });
      dispatch({
        type: "add_step",
        step: {
          id: ringId,
          kind: "ring_users",
          memberIds: [],
          mode: "all_at_once",
          durationSec: 30,
          next: vmId,
        } as RingUsersStep,
      });
      const menuId = newStepId();
      const menu: PhoneMenuStep = {
        id: menuId,
        kind: "phone_menu",
        prompt: `Welcome to ${state.customerName || "us"}. Press 1 for sales, press 2 for support.`,
        options: [
          { id: uuidv4(), digit: "1", label: "Sales", next: ringId },
          { id: uuidv4(), digit: "2", label: "Support" },
        ],
        fallback: vmId,
      };
      dispatch({ type: "add_step", step: menu });
      dispatch({ type: "set_root", numberId: number.id, stepId: menuId });
    }
  }

  if (!number) return null;
  const ready = !!root && isStepFilled(root, state.steps);

  return (
    <QShell
      eyebrow={`Behavior for line ${lineIndex + 1} of ${state.numbers.length}`}
      title={
        <>
          When{" "}
          <span className="font-grotesque font-bold">
            {number.label || `line #${lineIndex + 1}`}
          </span>{" "}
          rings, what should happen?
        </>
      }
      subtitle="Pick the closest fit. You can refine the details right after."
      onNext={ready ? onNext : undefined}
      onBack={onBack}
      nextDisabled={!ready}
    >
      <div className="grid grid-cols-2 gap-3">
        {CHOICES.map((c) => {
          const active = currentChoice === c.kind;
          return (
            <button
              key={c.kind}
              onClick={() => setChoice(c.kind)}
              className={cn(
                "text-left rounded-xl border-2 p-4 transition-all",
                active
                  ? "border-[var(--color-extra-highlight)] bg-[var(--color-extra-highlight-light)] -translate-y-0.5 shadow-[var(--shadow-small)]"
                  : "border-[var(--color-border-brand)] bg-white hover:border-[var(--color-extra-highlight)]/40"
              )}
            >
              <span className={cn("size-9 rounded-lg inline-flex items-center justify-center mb-2", c.tint)}>
                <c.icon className="size-4" />
              </span>
              <p className="font-grotesque text-[16px] font-semibold leading-tight">
                {c.label}
              </p>
              <p className="text-[12px] text-[rgba(11,33,32,0.55)] leading-snug mt-0.5">
                {c.blurb}
              </p>
            </button>
          );
        })}
      </div>

      {currentChoice && root && (
        <div className="rounded-xl border border-[var(--color-border-brand)] bg-[var(--color-grey)] p-4 mt-2 space-y-3">
          <p className="heading-style-cap !text-[10px]">Details</p>
          {root.kind === "ring_users" && (
            <RingUsersDetails step={root} />
          )}
          {root.kind === "voicemail" && (
            <VoicemailDetails step={root} />
          )}
          {root.kind === "forward_outside" && (
            <ForwardDetails step={root} />
          )}
          {root.kind === "phone_menu" && (
            <PhoneMenuDetails step={root} />
          )}
        </div>
      )}
    </QShell>
  );
}

function isStepFilled(step: FlowStep, _steps: Record<string, FlowStep>): boolean {
  switch (step.kind) {
    case "ring_users":
      return step.memberIds.length > 0;
    case "phone_menu":
      return step.prompt.trim().length > 0 && step.options.every((o) => !!o.next);
    case "forward_outside":
      return step.phoneNumber.trim().length > 0;
    case "voicemail":
      return step.notifyEmail.trim().length > 0;
    default:
      return true;
  }
}

function RingUsersDetails({ step }: { step: RingUsersStep }) {
  const { state, dispatch } = useBuilder();
  const [name, setName] = useState("");

  function addByName() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const found = state.team.find(
      (m) => m.name.toLowerCase().trim() === trimmed.toLowerCase()
    );
    if (found) {
      dispatch({
        type: "update_step",
        stepId: step.id,
        patch: { memberIds: [...step.memberIds, found.id] },
      });
    } else {
      const id = uuidv4();
      dispatch({
        type: "add_member",
        member: { id, name: trimmed, email: "", mobile: "", team: "" },
      });
      dispatch({
        type: "update_step",
        stepId: step.id,
        patch: { memberIds: [...step.memberIds, id] },
      });
    }
    setName("");
  }

  return (
    <div className="space-y-2">
      <p className="text-[12px] text-[rgba(11,33,32,0.65)]">Whose phone should ring?</p>
      <div className="flex flex-wrap gap-1.5">
        {step.memberIds.map((mid) => {
          const m = state.team.find((t) => t.id === mid);
          if (!m) return null;
          return (
            <span
              key={mid}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[var(--color-border-brand)] px-2.5 py-1 text-[12px]"
            >
              <span className="size-4 rounded-full bg-[var(--color-green)] text-white text-[8px] font-semibold inline-flex items-center justify-center">
                {m.name.charAt(0)}
              </span>
              {m.name}
              <button
                onClick={() =>
                  dispatch({
                    type: "update_step",
                    stepId: step.id,
                    patch: {
                      memberIds: step.memberIds.filter((id) => id !== mid),
                    },
                  })
                }
                className="text-[rgba(11,33,32,0.4)] hover:text-[var(--destructive)]"
              >
                <X className="size-3" />
              </button>
            </span>
          );
        })}
      </div>
      <div className="flex gap-1.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addByName();
            }
          }}
          placeholder="Name, then ↩"
          className="flex-1 text-[13px] rounded-md border border-[var(--color-border-brand)] bg-white px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--color-extra-highlight)]/30"
        />
        <button
          onClick={addByName}
          disabled={!name.trim()}
          className="allo-button is-primary is-small disabled:opacity-40"
        >
          <Plus className="size-3.5" /> Add
        </button>
      </div>
      <div className="flex items-center gap-2 mt-2 text-[12px]">
        <label className="text-[rgba(11,33,32,0.55)]">Ring</label>
        <select
          value={step.mode}
          onChange={(e) =>
            dispatch({
              type: "update_step",
              stepId: step.id,
              patch: { mode: e.target.value as "all_at_once" | "one_after_other" },
            })
          }
          className="rounded border border-[var(--color-border-brand)] bg-white px-2 py-1 text-[12px]"
        >
          <option value="all_at_once">everyone at once</option>
          <option value="one_after_other">one after the other</option>
        </select>
        <label className="text-[rgba(11,33,32,0.55)]">for</label>
        <input
          type="number"
          value={step.durationSec}
          onChange={(e) =>
            dispatch({
              type: "update_step",
              stepId: step.id,
              patch: { durationSec: Number(e.target.value) || 30 },
            })
          }
          className="w-12 rounded border border-[var(--color-border-brand)] bg-white px-1 py-1 text-[12px] text-center tabular"
        />
        <span className="text-[rgba(11,33,32,0.55)]">s, then voicemail.</span>
      </div>
    </div>
  );
}

function VoicemailDetails({ step }: { step: VoicemailStep }) {
  const { dispatch } = useBuilder();
  return (
    <div className="space-y-2">
      <div>
        <label className="block text-[12px] text-[rgba(11,33,32,0.65)] mb-1">
          Send the message to
        </label>
        <input
          type="email"
          value={step.notifyEmail}
          onChange={(e) =>
            dispatch({
              type: "update_step",
              stepId: step.id,
              patch: { notifyEmail: e.target.value },
            })
          }
          placeholder="team@yourbusiness.com"
          className="w-full text-[13px] rounded-md border border-[var(--color-border-brand)] bg-white px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--color-extra-highlight)]/30"
        />
      </div>
      <div>
        <label className="block text-[12px] text-[rgba(11,33,32,0.65)] mb-1">
          Greeting
        </label>
        <textarea
          value={step.greeting}
          onChange={(e) =>
            dispatch({
              type: "update_step",
              stepId: step.id,
              patch: { greeting: e.target.value },
            })
          }
          rows={2}
          className="w-full text-[13px] italic rounded-md border border-[var(--color-border-brand)] bg-white px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--color-extra-highlight)]/30"
        />
      </div>
    </div>
  );
}

function ForwardDetails({ step }: { step: ForwardOutsideStep }) {
  const { dispatch } = useBuilder();
  return (
    <div className="space-y-2">
      <div>
        <label className="block text-[12px] text-[rgba(11,33,32,0.65)] mb-1">
          Forward to
        </label>
        <input
          value={step.phoneNumber}
          onChange={(e) =>
            dispatch({
              type: "update_step",
              stepId: step.id,
              patch: { phoneNumber: e.target.value },
            })
          }
          placeholder="+1 (800) 555-0199"
          inputMode="tel"
          className="w-full text-[13px] font-mono rounded-md border border-[var(--color-border-brand)] bg-white px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--color-extra-highlight)]/30"
        />
      </div>
    </div>
  );
}

function PhoneMenuDetails({ step }: { step: PhoneMenuStep }) {
  const { dispatch } = useBuilder();
  return (
    <div className="space-y-2">
      <div>
        <label className="block text-[12px] text-[rgba(11,33,32,0.65)] mb-1">
          What does the caller hear?
        </label>
        <textarea
          value={step.prompt}
          onChange={(e) =>
            dispatch({
              type: "update_step",
              stepId: step.id,
              patch: { prompt: e.target.value },
            })
          }
          rows={2}
          className="w-full text-[13px] italic rounded-md border border-[var(--color-border-brand)] bg-white px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--color-extra-highlight)]/30"
        />
      </div>
      <p className="text-[11px] text-[rgba(11,33,32,0.55)]">
        Each menu option starts as &quot;ring my team.&quot; Edit details on the
        review screen if you need a different behavior per option.
      </p>
    </div>
  );
}
