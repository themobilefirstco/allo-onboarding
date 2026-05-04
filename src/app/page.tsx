import type { Metadata } from "next";
import { Hub } from "@/components/hub/hub";

export const metadata: Metadata = {
  title: "Allo onboarding · 3 directions",
  description:
    "Three UX directions for the new Allo onboarding tool — same data, same Excel, different door. Pick one.",
};

export default function HomePage() {
  return <Hub />;
}
