"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Share2,
} from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import { FlowCanvas } from "./flow-canvas";
import { TeamTable } from "./team-table";
import { PreviewPane } from "@/components/preview/preview-pane";
import { AiDraftEntry } from "./ai-draft-entry";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function BuilderShell() {
  const { state, dispatch, loadEmpty, loadExample } = useBuilder();
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!state.aiDraftSeen) {
    return <AiDraftEntry />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border-brand)] bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] flex items-center gap-3 px-4 sm:px-6 h-14">
          <a
            href="#"
            className="flex items-center gap-2 group shrink-0"
            title="Back to onboarding hub"
          >
            <span className="size-7 rounded-lg surface-green inline-flex items-center justify-center relative">
              <span className="relative z-10 text-[13px] font-grotesque font-bold text-[var(--color-yellow)] leading-none">a</span>
            </span>
            <span className="font-grotesque text-[15px] font-semibold tracking-tight text-[var(--color-green)] hidden sm:inline">
              Allo onboarding
            </span>
          </a>
          <div className="h-5 w-px bg-[var(--color-border-brand)] mx-1 hidden sm:block" />
          <CustomerNameField />
          <div className="flex-1" />
          <button
            onClick={() => loadExample()}
            className="allo-button is-ghost is-small hidden sm:inline-flex"
            title="Reload the Acme Restaurant demo"
          >
            <Sparkles className="size-3.5" /> Demo
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success("Link copied — share it on your Meet chat");
            }}
            className="allo-button is-border is-small hidden sm:inline-flex"
          >
            <Share2 className="size-3.5" /> Share
          </button>
          <button
            onClick={() => {
              if (confirm("Start over with a blank flow? Current work will be cleared.")) {
                loadEmpty();
              }
            }}
            className="allo-button is-ghost is-small"
            title="Clear everything and start a new customer"
          >
            <RotateCcw className="size-3.5" />
            <span className="hidden sm:inline">Start over</span>
          </button>
        </div>

        {/* Trust strip */}
        <div className="border-t border-[var(--color-border-brand)] bg-[var(--color-grey)]">
          <div className="mx-auto max-w-[1440px] flex items-center gap-4 px-4 sm:px-6 h-8 text-[11px] text-[rgba(11,33,32,0.55)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[var(--color-extra-highlight)] animate-pulse" />
              Autosaving as you type
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <Share2 className="size-3" /> Co-edit with the customer on the same URL
            </span>
            <span className="hidden md:inline">·</span>
            <span className="hidden md:inline-flex items-center gap-1.5">
              <Sparkles className="size-3 text-[var(--color-yellow)]" />
              AI-drafted from your Claap discovery call
            </span>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-[var(--color-border-brand)] bg-gradient-to-b from-white via-white to-[var(--color-grey)]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-8 sm:py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8">
          <div>
            <p className="heading-style-cap mb-3">Setup &middot; step 1 of 1</p>
            <h1 className="heading-style-h2_v2 max-w-2xl">
              Set up Allo for{" "}
              <span className="relative inline-block">
                <span className="relative z-10">{state.customerName || "this customer"}</span>
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 right-0 h-3 bg-[var(--color-yellow)]/55 rounded-sm -z-0"
                />
              </span>
              .
            </h1>
            <p className="text-size-regular text-[rgba(11,33,32,0.65)] mt-3 max-w-xl">
              Capture how every call should be handled — then send the setup to our
              onboarding team.
            </p>
          </div>
          <div className="hidden lg:flex items-end justify-end">
            <div className="text-right text-[11px] text-[rgba(11,33,32,0.5)] leading-snug max-w-[280px]">
              We do the wiring on our side.
              <br />
              Bryan from onboarding will email{" "}
              <span className="font-mono text-[rgba(11,33,32,0.7)]">
                {state.customerName ? `${state.customerName.toLowerCase().replace(/\s+/g, "")}@` : "your team"}
              </span>{" "}
              within 24 h with login links.
            </div>
          </div>
        </div>
      </section>

      {/* Main two-pane */}
      <div className="mx-auto max-w-[1440px] w-full flex-1 px-4 sm:px-6 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8">
        {/* Left pane */}
        <main className="space-y-12 pb-32 lg:pb-12">
          <section>
            <header className="mb-4 flex items-baseline gap-3 flex-wrap">
              <span className="size-7 rounded-md bg-[var(--color-green)] text-white inline-flex items-center justify-center font-grotesque text-[12px] font-semibold shrink-0">
                1
              </span>
              <h2 className="heading-style-h4 !text-[20px]">
                What happens when someone calls
              </h2>
              <span className="text-[13px] text-[rgba(11,33,32,0.55)] hidden sm:inline">
                Every line can have its own flow.
              </span>
            </header>
            <FlowCanvas />
          </section>

          <section>
            <header className="mb-4 flex items-baseline gap-3 flex-wrap">
              <span className="size-7 rounded-md bg-[var(--color-green)] text-white inline-flex items-center justify-center font-grotesque text-[12px] font-semibold shrink-0">
                2
              </span>
              <h2 className="heading-style-h4 !text-[20px]">Who works here</h2>
              <span className="text-[13px] text-[rgba(11,33,32,0.55)] hidden sm:inline">
                We&apos;ll email each person an invite link.
              </span>
            </header>
            <TeamTable />
          </section>
        </main>

        {/* Right pane */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <PreviewPane />
          </div>
        </aside>
      </div>

      {/* Mobile bottom sheet */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--color-border-brand)] bg-white shadow-[0_-12px_28px_-12px_rgba(11,33,32,0.18)]">
        <button
          onClick={() => setPreviewOpen((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium"
        >
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-[var(--color-extra-highlight)] animate-pulse" />
            Preview &amp; export
          </span>
          {previewOpen ? (
            <ChevronDown className="size-4" />
          ) : (
            <ChevronUp className="size-4" />
          )}
        </button>
        <div
          className={cn(
            "overflow-hidden transition-[max-height] duration-300 ease-out",
            previewOpen ? "max-h-[80vh]" : "max-h-0"
          )}
        >
          <div className="px-4 pb-6 pt-2 max-h-[80vh] overflow-y-auto">
            <PreviewPane />
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerNameField() {
  const { state, dispatch } = useBuilder();
  return (
    <label className="flex items-center gap-1.5 cursor-text group min-w-0">
      <span className="heading-style-cap !text-[10px] !mb-0 hidden sm:inline">
        Customer
      </span>
      <input
        value={state.customerName}
        onChange={(e) => dispatch({ type: "set_customer", name: e.target.value })}
        placeholder="Customer name"
        className="font-grotesque text-base font-semibold bg-transparent border-0 px-1.5 py-0.5 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--color-extra-highlight)]/40 max-w-[260px] min-w-0 truncate"
      />
    </label>
  );
}
