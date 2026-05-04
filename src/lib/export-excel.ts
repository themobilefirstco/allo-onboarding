import * as XLSX from "xlsx";
import type { BuilderState, FlowStep, TeamMember } from "./types";
import { STEP_LABEL } from "./types";

function memberName(team: TeamMember[], id: string): string {
  return team.find((m) => m.id === id)?.name ?? "(deleted)";
}

function describeConfig(step: FlowStep, team: TeamMember[]): string {
  switch (step.kind) {
    case "ring_users": {
      const names = step.memberIds.map((id) => memberName(team, id)).join(", ");
      return `${names || "(no one)"} — ${
        step.mode === "all_at_once" ? "all at once" : "one after the other"
      }, ${step.durationSec}s`;
    }
    case "phone_menu":
      return `Prompt: "${step.prompt}"\nOptions: ${step.options
        .map((o) => `${o.digit}=${o.label}`)
        .join(", ")}`;
    case "forward_outside":
      return `${step.phoneNumber}${step.label ? ` (${step.label})` : ""}`;
    case "voicemail":
      return `Greeting: "${step.greeting}"\nNotify: ${step.notifyEmail}`;
    case "play_message":
      return `"${step.message}"`;
    case "business_hours":
      return step.schedule;
  }
}

function nextLabel(step: FlowStep, state: BuilderState): string {
  switch (step.kind) {
    case "ring_users":
      return step.next ? STEP_LABEL[state.steps[step.next].kind] : "";
    case "play_message":
      return step.next ? STEP_LABEL[state.steps[step.next].kind] : "";
    case "phone_menu":
      return step.options
        .map(
          (o) =>
            `Press ${o.digit}: ${
              o.next ? STEP_LABEL[state.steps[o.next].kind] : "—"
            }`
        )
        .join("\n") +
        (step.fallback
          ? `\nFallback: ${STEP_LABEL[state.steps[step.fallback].kind]}`
          : "");
    case "business_hours":
      return [
        step.openNext ? `Open: ${STEP_LABEL[state.steps[step.openNext].kind]}` : "",
        step.closedNext ? `Closed: ${STEP_LABEL[state.steps[step.closedNext].kind]}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    case "forward_outside":
    case "voicemail":
      return "(end)";
  }
}

function ifMissed(step: FlowStep, state: BuilderState): string {
  if (step.kind === "ring_users" && step.next) {
    return STEP_LABEL[state.steps[step.next].kind];
  }
  return "";
}

function memberSteps(state: BuilderState, memberId: string): string {
  const labels: string[] = [];
  Object.values(state.steps).forEach((s, idx) => {
    if (s.kind === "ring_users" && s.memberIds.includes(memberId)) {
      labels.push(`Step ${idx + 1} (Ring my team)`);
    }
  });
  return labels.join(", ");
}

export function exportToExcel(state: BuilderState) {
  const wb = XLSX.utils.book_new();

  // Sheet: Numbers (which lines, which flow)
  const numberRows = state.numbers.map((n, idx) => ({
    "#": idx + 1,
    Label: n.label,
    "Phone number": n.e164,
    "Flow root": n.rootStepId
      ? STEP_LABEL[state.steps[n.rootStepId]?.kind ?? "voicemail"]
      : "(none)",
  }));
  const numbersSheet = XLSX.utils.json_to_sheet(numberRows);
  numbersSheet["!cols"] = [{ wch: 4 }, { wch: 28 }, { wch: 22 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, numbersSheet, "Numbers");

  // Sheet: Call flow steps
  const orderedSteps = Object.values(state.steps);
  const flowRows = orderedSteps.map((step, idx) => ({
    "Step #": idx + 1,
    Type: STEP_LABEL[step.kind],
    Configuration: describeConfig(step, state.team),
    "Next / branches": nextLabel(step, state),
    "If missed": ifMissed(step, state),
    "Used as root by": state.numbers
      .filter((n) => n.rootStepId === step.id)
      .map((n) => n.label)
      .join(", "),
  }));
  const flowSheet = XLSX.utils.json_to_sheet(flowRows);
  flowSheet["!cols"] = [
    { wch: 7 },
    { wch: 28 },
    { wch: 50 },
    { wch: 32 },
    { wch: 22 },
    { wch: 24 },
  ];
  XLSX.utils.book_append_sheet(wb, flowSheet, "Call flow");

  // Sheet: Team
  const teamRows = state.team.map((m, idx) => ({
    "#": idx + 1,
    Name: m.name,
    Email: m.email,
    Mobile: m.mobile,
    Team: m.team,
    "Rings on": memberSteps(state, m.id),
  }));
  const teamSheet = XLSX.utils.json_to_sheet(teamRows);
  teamSheet["!cols"] = [
    { wch: 4 },
    { wch: 22 },
    { wch: 28 },
    { wch: 22 },
    { wch: 14 },
    { wch: 28 },
  ];
  XLSX.utils.book_append_sheet(wb, teamSheet, "Team");

  // Sheet: Summary
  const summaryRows = [
    { Field: "Customer", Value: state.customerName },
    { Field: "Phone numbers", Value: state.numbers.length },
    { Field: "Call flow steps", Value: orderedSteps.length },
    { Field: "Team members", Value: state.team.length },
    { Field: "Generated", Value: new Date().toISOString().split("T")[0] },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet["!cols"] = [{ wch: 18 }, { wch: 50 }];
  XLSX.utils.book_append_sheet(wb, summarySheet, "Summary");

  const safe =
    (state.customerName || "Customer").replace(/[^a-z0-9-]+/gi, "_") || "Customer";
  const date = new Date().toISOString().split("T")[0];
  XLSX.writeFile(wb, `Allo_Onboarding_${safe}_${date}.xlsx`);
}
