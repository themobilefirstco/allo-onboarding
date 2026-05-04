import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Canvas · Allo onboarding",
  description:
    "Direction A — Zapier-style visual flow builder for setting up an Allo customer.",
};

export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
