"use client";

import Link from "next/link";
import { ArrowRight, Workflow, ListChecks, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const DIRECTIONS = [
  {
    href: "/canvas",
    eyebrow: "Direction A",
    title: "Canvas",
    sub: "Drag-and-connect visual flow, like Make",
    icon: Workflow,
    accent: "bg-[var(--color-tag-violet)]",
    accentSoft: "bg-[var(--color-tag-violet-bg)]",
    bullets: [
      "Drag nodes anywhere; drag handles to connect",
      "Cmd + scroll to zoom · pinch on trackpad · minimap",
      "Tidy-up button auto-arranges via ELK",
    ],
    risk: "Visual builder energy — best when the customer is comfortable with abstraction.",
    preview: <CanvasPreview />,
  },
  {
    href: "/wizard",
    eyebrow: "Direction B",
    title: "Wizard",
    sub: "One question at a time, Apple-calm",
    icon: ListChecks,
    accent: "bg-[var(--color-tag-amber)]",
    accentSoft: "bg-[var(--color-tag-amber-bg)]",
    bullets: [
      "Big H1 questions, generous whitespace",
      "Mobile-perfect by default",
      "Concrete progress (1 of 7)",
    ],
    risk: "Long for complex setups (5 lines × menus = many screens).",
    preview: <WizardPreview />,
  },
] as const;

export function Hub() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border-brand)] bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] flex items-center gap-3 px-4 sm:px-6 h-14">
          <span className="size-7 rounded-lg surface-green inline-flex items-center justify-center relative">
            <span className="relative z-10 text-[13px] font-grotesque font-bold text-[var(--color-yellow)] leading-none">a</span>
          </span>
          <span className="font-grotesque text-[15px] font-semibold tracking-tight text-[var(--color-green)]">
            Allo onboarding
          </span>
          <span className="hidden sm:inline text-[12px] text-[rgba(11,33,32,0.5)] ml-1">
            · 3 directions to compare
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] w-full px-4 sm:px-6 py-12 sm:py-16 lg:py-20 flex-1">
        <section className="max-w-3xl">
          <p className="heading-style-cap mb-3">
            <Sparkles className="size-3 inline -mt-0.5 mr-1 text-[var(--color-yellow)]" />
            For MJ &middot; pick a direction
          </p>
          <h1 className="heading-style-h1_v2">
            Two ways the rep + customer can build a setup together.
          </h1>
          <p className="text-size-medium text-[rgba(11,33,32,0.65)] mt-4 max-w-2xl">
            Both produce the <strong>same Excel</strong> for the onboarding team
            and write to the <strong>same data model</strong>. Only the input
            method changes. Click into each, walk the same scenario (Acme
            Restaurant), then pick.
          </p>
          <p className="text-[12px] text-[rgba(11,33,32,0.5)] italic mt-3 max-w-2xl">
            We tested an AI-led chat option — friction with multi-line setups
            didn&apos;t justify the magic. Two directions remain.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-10 sm:mt-12 max-w-4xl">
          {DIRECTIONS.map((d) => (
            <DirectionCard key={d.href} d={d} />
          ))}
        </section>

        <section className="mt-14 sm:mt-16">
          <p className="heading-style-cap mb-3">Side-by-side</p>
          <CompareTable />
        </section>

        <section className="mt-12 text-[12px] text-[rgba(11,33,32,0.45)] text-center">
          Same input. Same Excel.{" "}
          <span className="text-[var(--color-green)] font-medium">
            Same shareable link with the customer.
          </span>{" "}
          Pick the door.
        </section>
      </main>
    </div>
  );
}

function DirectionCard({ d }: { d: (typeof DIRECTIONS)[number] }) {
  return (
    <Link
      href={d.href}
      className="group relative flex flex-col rounded-2xl border border-[var(--color-border-brand)] bg-white p-5 hover:border-[var(--color-extra-highlight)]/40 transition-colors shadow-[var(--shadow-xsmall)] hover:shadow-[var(--shadow-medium)]"
    >
      <div className="flex items-center gap-2.5 mb-3">
        <span className={cn("size-8 rounded-lg inline-flex items-center justify-center text-white", d.accent)}>
          <d.icon className="size-4" />
        </span>
        <div className="leading-tight">
          <p className="heading-style-cap !text-[10px] !mb-0">{d.eyebrow}</p>
          <p className="font-grotesque text-[18px] font-semibold tracking-tight">
            {d.title}
          </p>
        </div>
      </div>
      <p className="text-[13px] text-[rgba(11,33,32,0.65)] mb-4">{d.sub}</p>

      <div className={cn("rounded-lg p-3 mb-4 border border-[var(--color-border-brand)]", d.accentSoft)}>
        {d.preview}
      </div>

      <ul className="space-y-1.5 mb-4">
        {d.bullets.map((b, i) => (
          <li key={i} className="text-[12px] text-[rgba(11,33,32,0.75)] flex items-start gap-1.5 leading-snug">
            <span className="text-[var(--color-extra-highlight)] mt-[1px]">✓</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <p className="text-[11px] text-[rgba(11,33,32,0.55)] italic mb-4 leading-snug">
        ⚠ {d.risk}
      </p>

      <div className="flex-1" />
      <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border-brand)]">
        <span className="text-[12px] font-medium text-[rgba(11,33,32,0.55)] group-hover:text-[var(--color-green)] transition-colors">
          Open the demo
        </span>
        <ArrowRight className="size-3.5 text-[var(--color-extra-highlight)] group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
}

function CanvasPreview() {
  return (
    <div className="flex flex-col items-center gap-1 py-1">
      <Mini label="Incoming" tone="dark" />
      <Bar />
      <Mini label="Phone menu" tone="violet" />
      <div className="flex gap-2">
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[8px] text-[rgba(11,33,32,0.5)]">1</span>
          <Mini label="Ring" tone="emerald" small />
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[8px] text-[rgba(11,33,32,0.5)]">2</span>
          <Mini label="Forward" tone="amber" small />
        </div>
      </div>
    </div>
  );
}

function WizardPreview() {
  return (
    <div className="py-1 space-y-1.5">
      <p className="text-[8px] text-[rgba(11,33,32,0.45)]">2 of 7</p>
      <p className="font-grotesque text-[13px] font-semibold leading-tight">
        How many phone lines?
      </p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={cn(
              "size-6 rounded inline-flex items-center justify-center text-[10px] font-medium border",
              n === 2
                ? "bg-[var(--color-green)] text-white border-[var(--color-green)]"
                : "bg-white border-[var(--color-border-brand)] text-[rgba(11,33,32,0.55)]"
            )}
          >
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

function Mini({
  label,
  tone,
  small,
}: {
  label: string;
  tone: "dark" | "emerald" | "violet" | "amber";
  small?: boolean;
}) {
  const tones = {
    dark: "bg-[var(--color-green)] text-white",
    emerald: "bg-[var(--color-tag-emerald)] text-white",
    violet: "bg-[var(--color-tag-violet)] text-white",
    amber: "bg-[var(--color-tag-amber)] text-white",
  };
  return (
    <span
      className={cn(
        "rounded text-[9px] font-medium leading-none",
        tones[tone],
        small ? "px-1.5 py-1" : "px-2 py-1.5"
      )}
    >
      {label}
    </span>
  );
}
function Bar() {
  return <span className="block w-px h-2 bg-[rgba(11,33,32,0.2)]" />;
}

function CompareTable() {
  const rows = [
    {
      label: "Layout",
      canvas: "Two-pane: drag-and-connect canvas + narration",
      wizard: "Single column, one question at a time",
    },
    {
      label: "Best for",
      canvas: "Tech-savvy customers, complex flows with branching",
      wizard: "Traditional businesses, calm pace, mobile",
    },
    {
      label: "Time to fill",
      canvas: "~3 min once you know the muscle",
      wizard: "~3 min, predictable from the first screen",
    },
    {
      label: "Bird's-eye view",
      canvas: "Always visible (the canvas itself)",
      wizard: "Only on the review screen",
    },
    {
      label: "Risk",
      canvas: "Visual builder energy can intimidate",
      wizard: "Long if customer has many lines",
    },
  ];
  return (
    <div className="rounded-xl border border-[var(--color-border-brand)] bg-white overflow-hidden text-[13px] max-w-4xl">
      <table className="w-full">
        <thead className="bg-[var(--color-grey)] text-left">
          <tr>
            <th className="px-4 py-3 heading-style-cap !text-[10px] !mb-0 w-[140px]"> </th>
            <th className="px-4 py-3 heading-style-cap !text-[10px] !mb-0">Canvas</th>
            <th className="px-4 py-3 heading-style-cap !text-[10px] !mb-0">Wizard</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-[var(--color-border-brand)]">
              <td className="px-4 py-3 font-medium text-[rgba(11,33,32,0.55)]">
                {r.label}
              </td>
              <td className="px-4 py-3">{r.canvas}</td>
              <td className="px-4 py-3">{r.wizard}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
