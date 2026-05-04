import type { BuilderState } from "@/lib/types";

/**
 * Wizard step shape. Each step is a discrete screen.
 * For looped steps (per-line details + behavior) the wizard generates
 * one entry per line at runtime via `expandSteps`.
 */
export type WizardStepKind =
  | "intro"
  | "customer"
  | "line_count"
  | "line_details"
  | "line_behavior"
  | "team"
  | "review";

export interface WizardStep {
  id: string;
  kind: WizardStepKind;
  /** For looped per-line steps, which line index this targets. */
  lineIndex?: number;
}

export function expandSteps(state: BuilderState): WizardStep[] {
  const steps: WizardStep[] = [
    { id: "intro", kind: "intro" },
    { id: "customer", kind: "customer" },
    { id: "line_count", kind: "line_count" },
  ];

  // For each phone number, two steps: details (label+e164), then behavior
  state.numbers.forEach((_, i) => {
    steps.push({ id: `line_details_${i}`, kind: "line_details", lineIndex: i });
    steps.push({ id: `line_behavior_${i}`, kind: "line_behavior", lineIndex: i });
  });

  steps.push({ id: "team", kind: "team" });
  steps.push({ id: "review", kind: "review" });

  return steps;
}
