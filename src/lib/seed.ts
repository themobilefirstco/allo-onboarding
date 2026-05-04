import { v4 as uuidv4 } from "uuid";
import type { BuilderState, FlowStep, TeamMember } from "./types";

export function emptyState(): BuilderState {
  const firstNumberId = uuidv4();
  return {
    customerName: "",
    numbers: [
      {
        id: firstNumberId,
        label: "Main line",
        e164: "",
        rootStepId: null,
      },
    ],
    activeNumberId: firstNumberId,
    steps: {},
    team: [],
    aiDraftSeen: false,
  };
}

/**
 * The user's example flow: press 1 sales → Bryan + Sabrina ring together,
 * if missed → voicemail; press 2 support → forward outside.
 * Two numbers: Main line (with menu) + Reservations (rings sales directly).
 */
export function exampleSeed(): BuilderState {
  const bryan: TeamMember = {
    id: uuidv4(),
    name: "Bryan Martin",
    email: "bryan@acme.com",
    mobile: "+1 (415) 555-0142",
    team: "Sales",
    aiDrafted: true,
  };
  const sabrina: TeamMember = {
    id: uuidv4(),
    name: "Sabrina Lee",
    email: "sabrina@acme.com",
    mobile: "+1 (415) 555-0167",
    team: "Sales",
    aiDrafted: true,
  };
  const marc: TeamMember = {
    id: uuidv4(),
    name: "Mark Daniels",
    email: "mark@acme.com",
    mobile: "+1 (415) 555-0119",
    team: "Owner",
    aiDrafted: true,
  };

  const voicemailId = uuidv4();
  const ringSalesId = uuidv4();
  const forwardSupportId = uuidv4();
  const menuId = uuidv4();

  const steps: Record<string, FlowStep> = {
    [voicemailId]: {
      id: voicemailId,
      kind: "voicemail",
      greeting:
        "Sorry we missed you. Leave us a message and we'll call you right back.",
      notifyEmail: "team@acme.com",
      aiDrafted: true,
    },
    [ringSalesId]: {
      id: ringSalesId,
      kind: "ring_users",
      memberIds: [bryan.id, sabrina.id],
      mode: "all_at_once",
      durationSec: 30,
      next: voicemailId,
      aiDrafted: true,
    },
    [forwardSupportId]: {
      id: forwardSupportId,
      kind: "forward_outside",
      phoneNumber: "+1 (800) 555-0199",
      label: "Answering service",
      aiDrafted: true,
    },
    [menuId]: {
      id: menuId,
      kind: "phone_menu",
      prompt:
        "Welcome to Acme Restaurant. Press 1 for reservations, press 2 for delivery, or stay on the line.",
      options: [
        { id: uuidv4(), digit: "1", label: "Reservations", next: ringSalesId },
        { id: uuidv4(), digit: "2", label: "Delivery", next: forwardSupportId },
      ],
      fallback: ringSalesId,
      aiDrafted: true,
    },
  };

  const mainId = uuidv4();
  const reservationsId = uuidv4();

  return {
    customerName: "Acme Restaurant",
    numbers: [
      {
        id: mainId,
        label: "Main line",
        e164: "+1 (415) 555-0100",
        rootStepId: menuId,
        aiDrafted: true,
      },
      {
        id: reservationsId,
        label: "Reservations only",
        e164: "+1 (415) 555-0101",
        rootStepId: ringSalesId,
        aiDrafted: true,
      },
    ],
    activeNumberId: mainId,
    steps,
    team: [bryan, sabrina, marc],
    aiDraftSeen: true,
  };
}

export function templateSeed(
  kind: "restaurant" | "doctor" | "real_estate" | "trades"
): BuilderState {
  const empty = emptyState();
  const ownerId = uuidv4();
  const owner: TeamMember = {
    id: ownerId,
    name: "",
    email: "",
    mobile: "",
    team: "Owner",
  };

  const lineId = empty.numbers[0].id;

  if (kind === "restaurant") {
    const ringId = uuidv4();
    const vmId = uuidv4();
    const menuId = uuidv4();
    const fwdId = uuidv4();
    const steps: Record<string, FlowStep> = {
      [vmId]: {
        id: vmId,
        kind: "voicemail",
        greeting: "Sorry we missed you — leave a message and we'll call back.",
        notifyEmail: "",
      },
      [ringId]: {
        id: ringId,
        kind: "ring_users",
        memberIds: [ownerId],
        mode: "all_at_once",
        durationSec: 25,
        next: vmId,
      },
      [fwdId]: { id: fwdId, kind: "forward_outside", phoneNumber: "" },
      [menuId]: {
        id: menuId,
        kind: "phone_menu",
        prompt:
          "Welcome to [your restaurant]. Press 1 for reservations, press 2 for delivery.",
        options: [
          { id: uuidv4(), digit: "1", label: "Reservations", next: ringId },
          { id: uuidv4(), digit: "2", label: "Delivery", next: fwdId },
        ],
        fallback: ringId,
      },
    };
    return {
      ...empty,
      customerName: "",
      numbers: [{ ...empty.numbers[0], label: "Main line", rootStepId: menuId }],
      activeNumberId: lineId,
      steps,
      team: [owner],
      aiDraftSeen: true,
    };
  }

  if (kind === "doctor") {
    const ringId = uuidv4();
    const vmId = uuidv4();
    const fwdId = uuidv4();
    const menuId = uuidv4();
    const steps: Record<string, FlowStep> = {
      [vmId]: {
        id: vmId,
        kind: "voicemail",
        greeting: "If this is an emergency, hang up and call 15. Otherwise leave a message.",
        notifyEmail: "",
      },
      [ringId]: {
        id: ringId,
        kind: "ring_users",
        memberIds: [ownerId],
        mode: "all_at_once",
        durationSec: 30,
        next: vmId,
      },
      [fwdId]: {
        id: fwdId,
        kind: "forward_outside",
        phoneNumber: "",
        label: "On-call doctor",
      },
      [menuId]: {
        id: menuId,
        kind: "phone_menu",
        prompt:
          "Press 1 to book or change an appointment, press 2 for the on-call doctor.",
        options: [
          { id: uuidv4(), digit: "1", label: "Appointments", next: ringId },
          { id: uuidv4(), digit: "2", label: "On-call", next: fwdId },
        ],
        fallback: vmId,
      },
    };
    return {
      ...empty,
      numbers: [{ ...empty.numbers[0], label: "Main line", rootStepId: menuId }],
      activeNumberId: lineId,
      steps,
      team: [owner],
      aiDraftSeen: true,
    };
  }

  if (kind === "real_estate") {
    const ringId = uuidv4();
    const vmId = uuidv4();
    const steps: Record<string, FlowStep> = {
      [vmId]: {
        id: vmId,
        kind: "voicemail",
        greeting: "Leave us a message with the listing reference.",
        notifyEmail: "",
      },
      [ringId]: {
        id: ringId,
        kind: "ring_users",
        memberIds: [ownerId],
        mode: "one_after_other",
        durationSec: 20,
        next: vmId,
      },
    };
    return {
      ...empty,
      numbers: [{ ...empty.numbers[0], label: "Agency line", rootStepId: ringId }],
      activeNumberId: lineId,
      steps,
      team: [owner],
      aiDraftSeen: true,
    };
  }

  // trades (plumber, electrician, etc.)
  const ringId = uuidv4();
  const vmId = uuidv4();
  const fwdId = uuidv4();
  const hoursId = uuidv4();
  const steps: Record<string, FlowStep> = {
    [vmId]: {
      id: vmId,
      kind: "voicemail",
      greeting: "Leave a message with your address and we'll call you back.",
      notifyEmail: "",
    },
    [ringId]: {
      id: ringId,
      kind: "ring_users",
      memberIds: [ownerId],
      mode: "all_at_once",
      durationSec: 25,
      next: vmId,
    },
    [fwdId]: {
      id: fwdId,
      kind: "forward_outside",
      phoneNumber: "",
      label: "Out-of-hours emergency",
    },
    [hoursId]: {
      id: hoursId,
      kind: "business_hours",
      schedule: "Mon–Sat 8 a.m.–6 p.m.",
      openNext: ringId,
      closedNext: fwdId,
    },
  };
  return {
    ...empty,
    numbers: [{ ...empty.numbers[0], label: "Main line", rootStepId: hoursId }],
    activeNumberId: lineId,
    steps,
    team: [owner],
    aiDraftSeen: true,
  };
}
