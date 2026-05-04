"use client";

import { useState } from "react";
import { Sparkles, Phone, ArrowRight, Loader2 } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import { Input } from "@/components/ui/input";

const RECENT_CALLS = [
  { id: "c1", customer: "Acme Restaurant", date: "2026-05-01", duration: "47 min" },
  { id: "c2", customer: "The Corner Bistro", date: "2026-04-30", duration: "52 min" },
  { id: "c3", customer: "Brooklyn Family Practice", date: "2026-04-29", duration: "38 min" },
  { id: "c4", customer: "Daniels & Sons Auto", date: "2026-04-28", duration: "29 min" },
];

export function AiDraftEntry() {
  const { dispatch, loadEmpty, loadExample } = useBuilder();
  const [picked, setPicked] = useState<string | null>("c1");
  const [url, setUrl] = useState("");
  const [drafting, setDrafting] = useState(false);

  function startDraft() {
    setDrafting(true);
    setTimeout(() => {
      loadExample();
      dispatch({ type: "mark_ai_seen" });
    }, 1100);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* Atmosphere */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 18% 0%, rgba(255,224,22,0.18) 0, transparent 35%), radial-gradient(circle at 82% 100%, rgba(0,138,96,0.12) 0, transparent 40%), #f6f5f2",
        }}
      />
      <div className="w-full max-w-[560px] surface-card !rounded-2xl shadow-[var(--shadow-xlarge)] overflow-hidden">
        <div className="px-7 pt-7 pb-5 border-b border-[var(--color-border-brand)] bg-gradient-to-br from-white to-[var(--color-grey)]">
          <div className="flex items-start gap-3 mb-4">
            <span
              className="size-10 rounded-xl inline-flex items-center justify-center shrink-0"
              style={{
                background: "var(--color-yellow-gradient)",
                boxShadow: "0 8px 18px -8px rgba(231,216,59,0.7)",
              }}
            >
              <Sparkles className="size-5 text-[var(--color-green)]" />
            </span>
            <div>
              <p className="heading-style-cap mb-1">Allo onboarding</p>
              <h1 className="heading-style-h3 !text-[26px]">
                Start from a sales call
              </h1>
            </div>
          </div>
          <p className="text-[14px] text-[rgba(11,33,32,0.65)] leading-relaxed">
            Pick a Claap recording — we&apos;ll draft the call flow and the team
            list from the conversation. You can then edit anything before
            exporting.
          </p>
        </div>

        <div className="px-7 py-6 space-y-5">
          <div>
            <p className="heading-style-cap mb-2">Recent calls</p>
            <div className="rounded-lg border border-[var(--color-border-brand)] divide-y divide-[var(--color-border-brand)] overflow-hidden">
              {RECENT_CALLS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setPicked(c.id)}
                  className={`w-full text-left px-3 py-2.5 flex items-center gap-3 transition-colors ${
                    picked === c.id
                      ? "bg-[var(--color-extra-highlight-light)]"
                      : "hover:bg-[var(--color-grey)]"
                  }`}
                >
                  <span
                    className={`size-4 rounded-full border-2 ${
                      picked === c.id
                        ? "border-[var(--color-extra-highlight)] bg-[var(--color-extra-highlight)]"
                        : "border-[rgba(11,33,32,0.3)] bg-white"
                    } flex items-center justify-center`}
                  >
                    {picked === c.id && (
                      <span className="size-1.5 rounded-full bg-white" />
                    )}
                  </span>
                  <Phone className="size-3.5 text-[rgba(11,33,32,0.5)]" />
                  <span className="text-[14px] font-medium flex-1">{c.customer}</span>
                  <span className="text-[11px] text-[rgba(11,33,32,0.5)] font-mono tabular">
                    {c.date} · {c.duration}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px bg-[var(--color-border-brand)]" />
            <span className="heading-style-cap !text-[10px]">or</span>
            <div className="flex-1 h-px bg-[var(--color-border-brand)]" />
          </div>

          <div>
            <p className="heading-style-cap mb-2">Paste a Claap URL</p>
            <Input
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (e.target.value.trim()) setPicked(null);
              }}
              placeholder="https://app.claap.io/…"
              className="text-sm"
            />
          </div>

          <button
            onClick={startDraft}
            disabled={drafting || (!picked && !url.trim())}
            className="super-button w-full inline-flex items-center justify-center gap-2 mt-2"
          >
            {drafting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Drafting flow from the call…
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Draft the flow
              </>
            )}
          </button>

          <button
            onClick={() => loadEmpty()}
            className="allo-button is-ghost w-full text-sm justify-center"
          >
            Skip — start with a blank flow
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
