"use client";

import { Phone, Sparkles } from "lucide-react";
import { useBuilder, emptyStep } from "@/lib/store/builder-store";
import type { StepKind } from "@/lib/types";
import { AddStepPopover } from "./add-step-popover";
import { BranchConnector } from "./branch-connector";
import { StepRenderer } from "./step-renderer";

export function MobileFlowStack() {
  const { state, dispatch, newStepId, activeNumber, loadTemplate } = useBuilder();
  const active = activeNumber();

  function addRoot(kind: StepKind) {
    const id = newStepId();
    dispatch({ type: "add_step", step: emptyStep(kind, id) });
    if (active) {
      dispatch({ type: "set_root", numberId: active.id, stepId: id });
    }
  }

  return (
    <div className="space-y-4">
      <RootCard label={active?.label ?? "this number"} e164={active?.e164 ?? ""} />

      {active?.rootStepId && state.steps[active.rootStepId] ? (
        <>
          <BranchConnector />
          <FlowSubtree
            stepId={active.rootStepId}
            visited={new Set([active.rootStepId])}
          />
        </>
      ) : (
        <EmptyFlow onPick={addRoot} loadTemplate={loadTemplate} />
      )}
    </div>
  );
}

function RootCard({ label, e164 }: { label: string; e164: string }) {
  return (
    <div className="bg-allo-dark text-white rounded-2xl px-5 py-4 flex items-center gap-3 shadow-[0_8px_24px_-12px_rgba(0,71,52,0.6)]">
      <span className="size-8 rounded-md bg-white/10 inline-flex items-center justify-center">
        <Phone className="size-4" />
      </span>
      <div>
        <p className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">
          When someone calls the {label}
        </p>
        <p className="text-sm font-mono">{e164 || "(no number set)"}</p>
      </div>
    </div>
  );
}

function EmptyFlow({
  onPick,
  loadTemplate,
}: {
  onPick: (kind: StepKind) => void;
  loadTemplate: (k: "restaurant" | "doctor" | "real_estate" | "trades") => void;
}) {
  return (
    <div className="bg-white border border-dashed border-allo-dark/25 rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="text-center max-w-md mx-auto space-y-1.5">
        <p className="text-base font-semibold tracking-tight">
          What should happen when this number rings?
        </p>
        <p className="text-sm text-muted-foreground">
          Pick a template that looks like your business — or build your own from
          scratch.
        </p>
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-2 text-center">
          <Sparkles className="size-3 inline mr-1 text-allo-yellow-deep" />
          Quick start
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <TemplateCard
            label="Restaurant"
            sub="Reservations + delivery menu"
            onClick={() => loadTemplate("restaurant")}
          />
          <TemplateCard
            label="Doctor's office"
            sub="Appointments + on-call"
            onClick={() => loadTemplate("doctor")}
          />
          <TemplateCard
            label="Real estate"
            sub="Cascade ringing on agents"
            onClick={() => loadTemplate("real_estate")}
          />
          <TemplateCard
            label="Trades"
            sub="Open hours + after-hours line"
            onClick={() => loadTemplate("trades")}
          />
        </div>
      </div>

      <div className="relative flex items-center gap-3">
        <div className="flex-1 h-px bg-border" />
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
          or build it yourself
        </span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <QuickButton onClick={() => onPick("ring_users")} label="Ring my team" />
        <QuickButton onClick={() => onPick("phone_menu")} label="Phone menu" />
        <QuickButton onClick={() => onPick("voicemail")} label="Voicemail" />
        <QuickButton
          onClick={() => onPick("forward_outside")}
          label="Forward to another number"
        />
        <AddStepPopover trigger="button" label="More…" onPick={onPick} />
      </div>
    </div>
  );
}

function TemplateCard({
  label,
  sub,
  onClick,
}: {
  label: string;
  sub: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-xl border border-border bg-white p-3 hover:border-allo-dark/30 hover:bg-allo-dark/[0.03] transition-colors space-y-0.5"
    >
      <p className="text-sm font-semibold">{label}</p>
      <p className="text-[11px] text-muted-foreground leading-snug">{sub}</p>
    </button>
  );
}

function QuickButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="text-xs font-medium border border-border bg-white rounded-md px-3 py-2 hover:border-allo-dark/30 hover:bg-allo-dark/[0.03] transition-colors"
    >
      + {label}
    </button>
  );
}

interface SubtreeProps {
  stepId: string;
  visited: Set<string>;
}

function FlowSubtree({ stepId, visited }: SubtreeProps) {
  const { state, dispatch, newStepId } = useBuilder();
  const step = state.steps[stepId];
  if (!step) return null;

  function attachAfter(kind: StepKind) {
    const id = newStepId();
    dispatch({ type: "add_step", step: emptyStep(kind, id) });
    dispatch({ type: "set_next", stepId: step.id, next: id });
  }

  return (
    <div className="space-y-2">
      <StepRenderer step={step} />

      {step.kind === "phone_menu" && (
        <MenuBranches step={step} visited={visited} />
      )}

      {step.kind === "ring_users" && (
        <RingUsersFallthrough step={step} visited={visited} />
      )}

      {step.kind === "play_message" && (
        <SimpleNext step={step} visited={visited} attachAfter={attachAfter} />
      )}
    </div>
  );
}

function SimpleNext({
  step,
  visited,
  attachAfter,
}: {
  step: import("@/lib/types").FlowStep & { next?: string };
  visited: Set<string>;
  attachAfter: (kind: StepKind) => void;
}) {
  if (step.next) {
    if (visited.has(step.next)) {
      return (
        <div className="text-[11px] text-muted-foreground italic px-2">
          → loops back
        </div>
      );
    }
    return (
      <>
        <BranchConnector label="then" />
        <FlowSubtree
          stepId={step.next}
          visited={new Set([...visited, step.next])}
        />
      </>
    );
  }
  return (
    <div className="inserter-zone py-2 text-center">
      <AddStepPopover trigger="inline" onPick={attachAfter} />
    </div>
  );
}

function RingUsersFallthrough({
  step,
  visited,
}: {
  step: import("@/lib/types").RingUsersStep;
  visited: Set<string>;
}) {
  const { dispatch, newStepId } = useBuilder();
  function attachMissed(kind: StepKind) {
    const id = newStepId();
    dispatch({ type: "add_step", step: emptyStep(kind, id) });
    dispatch({ type: "set_next", stepId: step.id, next: id });
  }
  if (step.next) {
    if (visited.has(step.next)) {
      return (
        <div className="text-[11px] text-muted-foreground italic px-2">
          ↺ loops back
        </div>
      );
    }
    return (
      <>
        <BranchConnector label="if nobody picks up" />
        <FlowSubtree
          stepId={step.next}
          visited={new Set([...visited, step.next])}
        />
      </>
    );
  }
  return (
    <div className="inserter-zone py-3 text-center space-y-1">
      <p className="text-[11px] text-muted-foreground">
        What if nobody picks up?
      </p>
      <AddStepPopover trigger="inline" onPick={attachMissed} />
    </div>
  );
}

function MenuBranches({
  step,
  visited,
}: {
  step: import("@/lib/types").PhoneMenuStep;
  visited: Set<string>;
}) {
  return (
    <div className="ml-4 sm:ml-8 space-y-3 border-l-2 border-dashed border-allo-dark/15 pl-4 sm:pl-6 mt-1">
      {step.options.map((opt) => (
        <div key={opt.id}>
          <BranchPathHeader
            pill={`If they press ${opt.digit} — ${opt.label || "(unlabeled)"}`}
          />
          {opt.next ? (
            visited.has(opt.next) ? (
              <p className="text-[11px] text-muted-foreground italic ml-2 mt-1">
                ↺ loops back
              </p>
            ) : (
              <FlowSubtree
                stepId={opt.next}
                visited={new Set([...visited, opt.next])}
              />
            )
          ) : (
            <p className="text-[11px] text-muted-foreground italic ml-2 mt-1">
              No step set yet — pick one in the &quot;→&quot; selector inside the
              menu card.
            </p>
          )}
        </div>
      ))}
      {step.fallback && (
        <div>
          <BranchPathHeader pill="If they don't press anything" />
          {visited.has(step.fallback) ? (
            <p className="text-[11px] text-muted-foreground italic ml-2 mt-1">
              ↺ loops back
            </p>
          ) : (
            <FlowSubtree
              stepId={step.fallback}
              visited={new Set([...visited, step.fallback])}
            />
          )}
        </div>
      )}
    </div>
  );
}

function BranchPathHeader({ pill }: { pill: string }) {
  return (
    <div className="-ml-4 sm:-ml-6 mb-1.5">
      <span className="branch-pill">{pill}</span>
    </div>
  );
}
