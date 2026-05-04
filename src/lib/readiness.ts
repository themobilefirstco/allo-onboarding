import type { BuilderState, FlowStep } from "./types";

export interface ReadinessIssue {
  ok: boolean;
  message: string;
}

export function computeReadiness(state: BuilderState): ReadinessIssue[] {
  const issues: ReadinessIssue[] = [];

  issues.push({
    ok: !!state.customerName.trim(),
    message: "Customer name is set",
  });
  issues.push({
    ok: state.numbers.every((n) => n.e164.trim()),
    message: "Every phone line has a number",
  });
  issues.push({
    ok: state.numbers.every((n) => !!n.rootStepId),
    message: "Every phone line has a flow",
  });

  for (const step of Object.values(state.steps)) {
    issues.push(...checkStep(step, state));
  }

  for (const m of state.team) {
    if (!m.name.trim()) continue;
    if (!m.email.trim()) {
      issues.push({ ok: false, message: `${m.name} is missing an email` });
    }
    if (!m.mobile.trim()) {
      issues.push({ ok: false, message: `${m.name} is missing a mobile number` });
    }
  }

  return issues;
}

function checkStep(step: FlowStep, state: BuilderState): ReadinessIssue[] {
  switch (step.kind) {
    case "ring_users":
      if (step.memberIds.length === 0) {
        return [{ ok: false, message: '"Ring my team" needs at least 1 person' }];
      }
      const missing = step.memberIds.filter(
        (id) => !state.team.find((m) => m.id === id)
      );
      if (missing.length > 0) {
        return [
          {
            ok: false,
            message: '"Ring my team" references a teammate that no longer exists',
          },
        ];
      }
      return [];
    case "phone_menu":
      if (!step.prompt.trim())
        return [{ ok: false, message: "Phone menu has no prompt" }];
      if (step.options.length === 0)
        return [{ ok: false, message: "Phone menu has no options" }];
      const unrouted = step.options.filter((o) => !o.next);
      if (unrouted.length > 0) {
        return [
          {
            ok: false,
            message: `Phone menu option ${unrouted
              .map((o) => o.digit)
              .join(", ")} has no next step`,
          },
        ];
      }
      return [];
    case "forward_outside":
      if (!step.phoneNumber.trim())
        return [{ ok: false, message: "Forward step is missing a phone number" }];
      return [];
    case "voicemail":
      if (!step.notifyEmail.trim())
        return [
          {
            ok: false,
            message: "Voicemail is missing the email to send messages to",
          },
        ];
      return [];
    case "play_message":
    case "business_hours":
      return [];
  }
}

export function isReady(issues: ReadinessIssue[]): boolean {
  return issues.every((i) => i.ok);
}
