import type { BuilderState, FlowStep, TeamMember } from "./types";

function memberName(team: TeamMember[], id: string): string {
  return team.find((m) => m.id === id)?.name?.trim() || "(unnamed teammate)";
}

function describeStep(
  step: FlowStep | undefined,
  state: BuilderState,
  depth = 0
): string {
  if (!step) return "";
  const indent = "  ".repeat(depth);
  switch (step.kind) {
    case "ring_users": {
      const names = step.memberIds.map((id) => memberName(state.team, id));
      const joined =
        names.length === 0
          ? "**no one yet**"
          : names.length === 1
            ? `**${names[0]}**`
            : names.length === 2
              ? `**${names[0]}** and **${names[1]}**`
              : `**${names.slice(0, -1).join(", ")}** and **${names[names.length - 1]}**`;
      const mode =
        step.mode === "all_at_once" ? "ring at the same time" : "ring one after the other";
      const parts = [
        `${indent}${joined} ${mode} for **${step.durationSec} seconds**.`,
      ];
      if (step.next) {
        parts.push(`${indent}If nobody picks up:`);
        parts.push(describeStep(state.steps[step.next], state, depth + 1));
      }
      return parts.join("\n");
    }
    case "phone_menu": {
      const parts = [`${indent}They hear: *“${step.prompt}”*`];
      for (const opt of step.options) {
        parts.push(
          `${indent}- If they press **${opt.digit}** (${opt.label || "—"}):`
        );
        if (opt.next) {
          parts.push(describeStep(state.steps[opt.next], state, depth + 2));
        } else {
          parts.push(`${indent}    nothing happens yet.`);
        }
      }
      if (step.fallback) {
        parts.push(`${indent}- If they don't press anything:`);
        parts.push(describeStep(state.steps[step.fallback], state, depth + 2));
      }
      return parts.join("\n");
    }
    case "forward_outside":
      return `${indent}The call is forwarded to **${
        step.phoneNumber || "(no number set)"
      }**${step.label ? ` (${step.label})` : ""}.`;
    case "voicemail":
      return `${indent}The call goes to **voicemail**${
        step.notifyEmail
          ? ` and a transcript is emailed to **${step.notifyEmail}**`
          : ""
      }.`;
    case "play_message": {
      const parts = [`${indent}They hear: *“${step.message}”*`];
      if (step.next) {
        parts.push(`${indent}Then:`);
        parts.push(describeStep(state.steps[step.next], state, depth + 1));
      }
      return parts.join("\n");
    }
    case "business_hours": {
      const parts = [`${indent}During **${step.schedule}**:`];
      if (step.openNext) {
        parts.push(describeStep(state.steps[step.openNext], state, depth + 1));
      }
      parts.push(`${indent}Outside those hours:`);
      if (step.closedNext) {
        parts.push(describeStep(state.steps[step.closedNext], state, depth + 1));
      } else {
        parts.push(`${indent}  nothing set yet.`);
      }
      return parts.join("\n");
    }
  }
}

export function buildNarration(state: BuilderState): string {
  const sections: string[] = [];
  for (const number of state.numbers) {
    if (!number.rootStepId) {
      sections.push(
        `When someone calls the **${number.label}** (${
          number.e164 || "no number set"
        }), nothing happens yet — add the first step.`
      );
      continue;
    }
    const root = state.steps[number.rootStepId];
    if (!root) continue;
    const intro = `When someone calls the **${number.label}** (${
      number.e164 || "no number set"
    }):`;
    sections.push(`${intro}\n${describeStep(root, state, 1)}`);
  }
  return sections.join("\n\n") || "No phone numbers yet.";
}
