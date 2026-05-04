export type StepKind =
  | "ring_users"
  | "phone_menu"
  | "forward_outside"
  | "voicemail"
  | "play_message"
  | "business_hours";

export type RingMode = "all_at_once" | "one_after_other";

export interface RingUsersStep {
  id: string;
  kind: "ring_users";
  memberIds: string[];
  mode: RingMode;
  durationSec: number;
  next?: string;
  aiDrafted?: boolean;
}

export interface PhoneMenuOption {
  id: string;
  digit: string;
  label: string;
  next?: string;
}

export interface PhoneMenuStep {
  id: string;
  kind: "phone_menu";
  prompt: string;
  options: PhoneMenuOption[];
  fallback?: string;
  aiDrafted?: boolean;
}

export interface ForwardOutsideStep {
  id: string;
  kind: "forward_outside";
  phoneNumber: string;
  label?: string;
  aiDrafted?: boolean;
}

export interface VoicemailStep {
  id: string;
  kind: "voicemail";
  greeting: string;
  notifyEmail: string;
  aiDrafted?: boolean;
}

export interface PlayMessageStep {
  id: string;
  kind: "play_message";
  message: string;
  next?: string;
  aiDrafted?: boolean;
}

export interface BusinessHoursStep {
  id: string;
  kind: "business_hours";
  schedule: string;
  openNext?: string;
  closedNext?: string;
  aiDrafted?: boolean;
}

export type FlowStep =
  | RingUsersStep
  | PhoneMenuStep
  | ForwardOutsideStep
  | VoicemailStep
  | PlayMessageStep
  | BusinessHoursStep;

export interface NumberLine {
  id: string;
  label: string;
  e164: string;
  /** When set, this number reuses another number's flow (rootStepId). */
  shareFlowWith?: string;
  rootStepId?: string | null;
  aiDrafted?: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  mobile: string;
  team: string;
  aiDrafted?: boolean;
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface BuilderState {
  customerName: string;
  numbers: NumberLine[];
  /** Which number is being edited in the canvas. */
  activeNumberId: string | null;
  /** All flow steps live in one pool. Each number's `rootStepId` selects its entry. */
  steps: Record<string, FlowStep>;
  team: TeamMember[];
  aiDraftSeen: boolean;
  /** User-overridden node positions on the canvas. Key = step id (or "incoming"). */
  positions?: Record<string, NodePosition>;
}

export const STEP_LABEL: Record<StepKind, string> = {
  ring_users: "Ring my team",
  phone_menu: "Phone menu (press 1, press 2…)",
  forward_outside: "Forward to another number",
  voicemail: "Voicemail",
  play_message: "Play a message",
  business_hours: "Open & closed hours",
};

export const STEP_BLURB: Record<StepKind, string> = {
  ring_users: "Ring one or more people on their Allo app or mobile.",
  phone_menu: "Let the caller pick where they go. Best when you have 2+ departments.",
  forward_outside: "Send the call to a number that's not on Allo (e.g. an answering service).",
  voicemail: "Take a message — we'll email a transcript to you.",
  play_message: "Say something to the caller (e.g. opening hours).",
  business_hours: "Do something different at night, weekends, or holidays.",
};
