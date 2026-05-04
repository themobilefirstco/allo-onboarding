"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { v4 as uuidv4 } from "uuid";
import type {
  BuilderState,
  FlowStep,
  StepKind,
  TeamMember,
  PhoneMenuStep,
  RingUsersStep,
  NumberLine,
} from "../types";
import { emptyState, exampleSeed, templateSeed } from "../seed";

type Action =
  | { type: "load"; state: BuilderState }
  | { type: "set_customer"; name: string }
  | { type: "set_root"; numberId: string; stepId: string }
  | { type: "add_number"; number: NumberLine }
  | { type: "update_number"; numberId: string; patch: Partial<NumberLine> }
  | { type: "delete_number"; numberId: string }
  | { type: "select_number"; numberId: string }
  | { type: "add_step"; step: FlowStep }
  | { type: "update_step"; stepId: string; patch: Partial<FlowStep> }
  | { type: "delete_step"; stepId: string }
  | { type: "set_next"; stepId: string; next: string | undefined }
  | { type: "set_menu_option_next"; stepId: string; optionId: string; next: string | undefined }
  | { type: "set_menu_fallback"; stepId: string; next: string | undefined }
  | { type: "set_business_branch"; stepId: string; which: "open" | "closed"; next: string | undefined }
  | { type: "add_member"; member: TeamMember }
  | { type: "update_member"; memberId: string; patch: Partial<TeamMember> }
  | { type: "delete_member"; memberId: string }
  | { type: "set_team"; team: TeamMember[] }
  | { type: "set_position"; nodeId: string; x: number; y: number }
  | { type: "clear_positions" }
  | { type: "mark_ai_seen" }
  | { type: "reset" };

function reducer(state: BuilderState, action: Action): BuilderState {
  switch (action.type) {
    case "load":
      return action.state;
    case "set_customer":
      return { ...state, customerName: action.name };
    case "set_root": {
      return {
        ...state,
        numbers: state.numbers.map((n) =>
          n.id === action.numberId
            ? { ...n, rootStepId: action.stepId, aiDrafted: false }
            : n
        ),
      };
    }
    case "add_number":
      return {
        ...state,
        numbers: [...state.numbers, action.number],
        activeNumberId: action.number.id,
      };
    case "update_number":
      return {
        ...state,
        numbers: state.numbers.map((n) =>
          n.id === action.numberId ? { ...n, ...action.patch, aiDrafted: false } : n
        ),
      };
    case "delete_number": {
      if (state.numbers.length === 1) return state;
      const next = state.numbers.filter((n) => n.id !== action.numberId);
      return {
        ...state,
        numbers: next,
        activeNumberId:
          state.activeNumberId === action.numberId ? next[0].id : state.activeNumberId,
      };
    }
    case "select_number":
      return { ...state, activeNumberId: action.numberId };
    case "add_step": {
      const steps = { ...state.steps, [action.step.id]: action.step };
      let nextNumbers = state.numbers;
      if (state.activeNumberId) {
        const active = state.numbers.find((n) => n.id === state.activeNumberId);
        if (active && !active.rootStepId) {
          nextNumbers = state.numbers.map((n) =>
            n.id === state.activeNumberId ? { ...n, rootStepId: action.step.id } : n
          );
        }
      }
      return { ...state, steps, numbers: nextNumbers };
    }
    case "update_step": {
      const existing = state.steps[action.stepId];
      if (!existing) return state;
      // Editing clears the AI badge (per user feedback)
      const merged = {
        ...existing,
        ...action.patch,
        aiDrafted: false,
      } as FlowStep;
      return { ...state, steps: { ...state.steps, [action.stepId]: merged } };
    }
    case "delete_step": {
      const { [action.stepId]: _removed, ...rest } = state.steps;
      void _removed;
      const cleaned = Object.fromEntries(
        Object.entries(rest).map(([id, step]) => {
          let s: FlowStep = step;
          if ("next" in s && s.next === action.stepId) {
            s = { ...s, next: undefined } as FlowStep;
          }
          if (s.kind === "phone_menu") {
            s = {
              ...s,
              options: s.options.map((o) =>
                o.next === action.stepId ? { ...o, next: undefined } : o
              ),
              fallback: s.fallback === action.stepId ? undefined : s.fallback,
            };
          }
          if (s.kind === "business_hours") {
            s = {
              ...s,
              openNext: s.openNext === action.stepId ? undefined : s.openNext,
              closedNext: s.closedNext === action.stepId ? undefined : s.closedNext,
            };
          }
          return [id, s];
        })
      );
      const nextNumbers = state.numbers.map((n) =>
        n.rootStepId === action.stepId ? { ...n, rootStepId: null } : n
      );
      return {
        ...state,
        steps: cleaned,
        numbers: nextNumbers,
      };
    }
    case "set_next": {
      const existing = state.steps[action.stepId];
      if (!existing || !("next" in existing)) return state;
      return {
        ...state,
        steps: {
          ...state.steps,
          [action.stepId]: { ...existing, next: action.next, aiDrafted: false } as FlowStep,
        },
      };
    }
    case "set_menu_option_next": {
      const existing = state.steps[action.stepId];
      if (!existing || existing.kind !== "phone_menu") return state;
      const updated: PhoneMenuStep = {
        ...existing,
        options: existing.options.map((o) =>
          o.id === action.optionId ? { ...o, next: action.next } : o
        ),
        aiDrafted: false,
      };
      return { ...state, steps: { ...state.steps, [action.stepId]: updated } };
    }
    case "set_menu_fallback": {
      const existing = state.steps[action.stepId];
      if (!existing || existing.kind !== "phone_menu") return state;
      return {
        ...state,
        steps: {
          ...state.steps,
          [action.stepId]: { ...existing, fallback: action.next, aiDrafted: false },
        },
      };
    }
    case "set_business_branch": {
      const existing = state.steps[action.stepId];
      if (!existing || existing.kind !== "business_hours") return state;
      const key = action.which === "open" ? "openNext" : "closedNext";
      return {
        ...state,
        steps: {
          ...state.steps,
          [action.stepId]: { ...existing, [key]: action.next, aiDrafted: false },
        },
      };
    }
    case "add_member":
      return { ...state, team: [...state.team, action.member] };
    case "update_member":
      return {
        ...state,
        team: state.team.map((m) =>
          m.id === action.memberId ? { ...m, ...action.patch, aiDrafted: false } : m
        ),
      };
    case "delete_member": {
      const remaining = state.team.filter((m) => m.id !== action.memberId);
      const cleanedSteps = Object.fromEntries(
        Object.entries(state.steps).map(([id, s]) => {
          if (s.kind === "ring_users") {
            const filtered: RingUsersStep = {
              ...s,
              memberIds: s.memberIds.filter((mid) => mid !== action.memberId),
            };
            return [id, filtered];
          }
          return [id, s];
        })
      );
      return { ...state, team: remaining, steps: cleanedSteps };
    }
    case "set_team":
      return { ...state, team: action.team };
    case "set_position": {
      const positions = { ...(state.positions ?? {}) };
      positions[action.nodeId] = { x: action.x, y: action.y };
      return { ...state, positions };
    }
    case "clear_positions":
      return { ...state, positions: {} };
    case "mark_ai_seen":
      return { ...state, aiDraftSeen: true };
    case "reset":
      return emptyState();
  }
}

const STORAGE_KEY_BASE = "allo-onboarding:v2";

interface Ctx {
  state: BuilderState;
  dispatch: React.Dispatch<Action>;
  loadExample: () => void;
  loadEmpty: () => void;
  loadTemplate: (kind: "restaurant" | "doctor" | "real_estate" | "trades") => void;
  newStepId: () => string;
  activeNumber: () => NumberLine | undefined;
}

const BuilderCtx = createContext<Ctx | null>(null);

export function BuilderProvider({
  children,
  initial,
  scope = "default",
}: {
  children: ReactNode;
  initial?: BuilderState;
  /** Per-route storage namespace so /canvas, /chat, /wizard each have their own scratch space. */
  scope?: string;
}) {
  const [state, dispatch] = useReducer(reducer, initial ?? emptyState());
  const storageKey = `${STORAGE_KEY_BASE}:${scope}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as BuilderState;
        if (parsed && typeof parsed === "object" && Array.isArray(parsed.numbers)) {
          dispatch({ type: "load", state: parsed });
        }
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = setTimeout(() => {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(state));
      } catch {}
    }, 200);
    return () => clearTimeout(id);
  }, [state, storageKey]);

  const loadExample = useCallback(() => {
    dispatch({ type: "load", state: exampleSeed() });
  }, []);
  const loadEmpty = useCallback(() => {
    dispatch({ type: "load", state: { ...emptyState(), aiDraftSeen: true } });
  }, []);
  const loadTemplate = useCallback(
    (kind: "restaurant" | "doctor" | "real_estate" | "trades") => {
      dispatch({ type: "load", state: templateSeed(kind) });
    },
    []
  );

  const value = useMemo<Ctx>(
    () => ({
      state,
      dispatch,
      loadExample,
      loadEmpty,
      loadTemplate,
      newStepId: () => uuidv4(),
      activeNumber: () => state.numbers.find((n) => n.id === state.activeNumberId),
    }),
    [state, loadExample, loadEmpty, loadTemplate]
  );

  return <BuilderCtx.Provider value={value}>{children}</BuilderCtx.Provider>;
}

export function useBuilder() {
  const ctx = useContext(BuilderCtx);
  if (!ctx) throw new Error("useBuilder must be used inside BuilderProvider");
  return ctx;
}

export function emptyStep(kind: StepKind, id: string): FlowStep {
  switch (kind) {
    case "ring_users":
      return {
        id,
        kind,
        memberIds: [],
        mode: "all_at_once",
        durationSec: 30,
      };
    case "phone_menu":
      return {
        id,
        kind,
        prompt: "Welcome. Press 1 for sales, press 2 for support.",
        options: [
          { id: uuidv4(), digit: "1", label: "Sales" },
          { id: uuidv4(), digit: "2", label: "Support" },
        ],
      };
    case "forward_outside":
      return { id, kind, phoneNumber: "" };
    case "voicemail":
      return {
        id,
        kind,
        greeting:
          "Sorry we missed you. Leave us a message and we'll call you back.",
        notifyEmail: "",
      };
    case "play_message":
      return { id, kind, message: "Thanks for calling." };
    case "business_hours":
      return { id, kind, schedule: "Mon–Fri, 9 a.m.–7 p.m." };
  }
}

export function newNumberLine(label = "New line"): NumberLine {
  return { id: uuidv4(), label, e164: "", rootStepId: null };
}
