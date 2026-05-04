"use client";

import type { FlowStep } from "@/lib/types";
import { RingUsersCard } from "./cards/ring-users-card";
import { PhoneMenuCard } from "./cards/phone-menu-card";
import { ForwardOutsideCard } from "./cards/forward-outside-card";
import { VoicemailCard } from "./cards/voicemail-card";
import { PlayMessageCard } from "./cards/play-message-card";
import { BusinessHoursCard } from "./cards/business-hours-card";

export function StepRenderer({ step }: { step: FlowStep }) {
  switch (step.kind) {
    case "ring_users":
      return <RingUsersCard step={step} />;
    case "phone_menu":
      return <PhoneMenuCard step={step} />;
    case "forward_outside":
      return <ForwardOutsideCard step={step} />;
    case "voicemail":
      return <VoicemailCard step={step} />;
    case "play_message":
      return <PlayMessageCard step={step} />;
    case "business_hours":
      return <BusinessHoursCard step={step} />;
  }
}
