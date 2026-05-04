"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Phone } from "lucide-react";
import type { NumberLine } from "@/lib/types";

export function IncomingNode({ data }: NodeProps) {
  const number = (data as { number: NumberLine }).number;
  return (
    <div
      className="surface-green rounded-2xl px-4 py-3 flex items-center gap-3 relative"
      style={{ width: 320, boxShadow: "var(--shadow-medium)" }}
    >
      <span className="size-9 rounded-lg bg-white/12 inline-flex items-center justify-center backdrop-blur-sm relative z-10">
        <Phone className="size-4 text-white" />
      </span>
      <div className="relative z-10 min-w-0">
        <p className="text-[10px] uppercase tracking-[0.16em] text-white/55 font-semibold font-grotesque">
          When someone calls
        </p>
        <p className="text-sm font-medium truncate">
          {number.label}
          <span className="text-white/55 font-normal mx-1.5">·</span>
          <span className="font-mono text-white/85 text-[13px]">
            {number.e164 || "no number set"}
          </span>
        </p>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-white !border-[var(--color-extra-highlight)] !opacity-100"
      />
    </div>
  );
}
