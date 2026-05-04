"use client";

import { useRef } from "react";
import { Download, Mail, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { useBuilder } from "@/lib/store/builder-store";
import { exportToExcel } from "@/lib/export-excel";
import { computeReadiness, isReady } from "@/lib/readiness";

const CONFETTI_COLORS = ["#ffe016", "#008a60", "#0b2120", "#9d59e3"];

export function ExportActions() {
  const { state } = useBuilder();
  const issues = computeReadiness(state);
  const ready = isReady(issues);
  const stepsCount = Object.keys(state.steps).length;
  const peopleCount = state.team.filter((m) => m.name.trim()).length;
  const numbersCount = state.numbers.length;
  const burstRef = useRef<HTMLDivElement>(null);

  function fireConfetti() {
    const host = burstRef.current;
    if (!host) return;
    host.innerHTML = "";
    for (let i = 0; i < 18; i++) {
      const piece = document.createElement("span");
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
      const dist = 70 + Math.random() * 70;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 30;
      const size = 5 + Math.random() * 6;
      piece.style.cssText = `
        position:absolute;left:50%;top:50%;width:${size}px;height:${size}px;
        background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};
        border-radius:${i % 3 === 0 ? "50%" : "2px"};
        transform:translate(-50%,-50%) rotate(${Math.random() * 360}deg);
        opacity:1;pointer-events:none;
        animation:burst-out 700ms cubic-bezier(0.16,1,0.3,1) forwards;
        --tx:${tx}px;--ty:${ty}px;
      `;
      host.appendChild(piece);
    }
    setTimeout(() => host.replaceChildren(), 800);
  }

  return (
    <div className="rounded-xl border border-[var(--color-border-brand)] bg-white p-4 space-y-3 relative">
      <style jsx>{`
        @keyframes burst-out {
          to {
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
      <div>
        <p className="heading-style-cap">
          {ready ? "Ready to hand off" : "Almost there"}
        </p>
        <p className="text-[13px] mt-1 text-[rgba(11,33,32,0.75)] tabular">
          <strong className="text-[var(--color-green)]">{numbersCount}</strong> phone line
          {numbersCount === 1 ? "" : "s"}{" "}
          <span className="text-[rgba(11,33,32,0.35)]">·</span>{" "}
          <strong className="text-[var(--color-green)]">{stepsCount}</strong> step
          {stepsCount === 1 ? "" : "s"}{" "}
          <span className="text-[rgba(11,33,32,0.35)]">·</span>{" "}
          <strong className="text-[var(--color-green)]">{peopleCount}</strong>{" "}
          {peopleCount === 1 ? "teammate" : "teammates"}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <div className="relative">
          <div
            ref={burstRef}
            className="absolute inset-0 pointer-events-none overflow-visible"
          />
          <button
            onClick={() => {
              fireConfetti();
              toast.success("Sent to onboarding", {
                description:
                  "Léa from onboarding will set this up within 24 h.",
              });
            }}
            disabled={!ready}
            className="super-button w-full text-sm flex items-center justify-center gap-2"
          >
            <Mail className="size-4" /> Send to onboarding
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              try {
                exportToExcel(state);
                toast.success("Excel downloaded");
              } catch (err) {
                toast.error("Could not export — check browser console");
                console.error(err);
              }
            }}
            disabled={!ready}
            className="allo-button is-border is-small justify-center disabled:opacity-50"
            title="Download an Excel for the onboarding team"
          >
            <Download className="size-3.5" /> .xlsx
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success("Link copied — share it on the Meet chat");
            }}
            className="allo-button is-border is-small justify-center"
          >
            <LinkIcon className="size-3.5" /> Share
          </button>
        </div>
      </div>
    </div>
  );
}
