import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wizard · Allo onboarding",
  description:
    "Direction C — One question at a time, Apple-calm interview, no flow builder.",
};

export default function WizardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
