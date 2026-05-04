"use client";

import { useBuilder } from "@/lib/store/builder-store";
import { buildNarration } from "@/lib/narration";

function renderInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      parts.push(
        <strong key={key++} className="font-semibold text-[var(--color-green)]">
          {m[1]}
        </strong>
      );
    } else if (m[2] !== undefined) {
      parts.push(
        <em key={key++} className="italic text-[rgba(11,33,32,0.78)]">
          {m[2]}
        </em>
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Narration() {
  const { state } = useBuilder();
  const text = buildNarration(state);
  const lines = text.split("\n");
  return (
    <div className="rounded-xl bg-[var(--color-grey)] border border-[var(--color-border-brand)] p-3.5 text-[13px] leading-[1.55] text-[rgba(11,33,32,0.85)] space-y-1">
      {lines.map((line, i) => {
        const trimmed = line.trimStart();
        const indentLevel = (line.length - trimmed.length) / 2;
        const isBullet = trimmed.startsWith("- ");
        return (
          <p
            key={i}
            style={{ paddingLeft: `${indentLevel * 12}px` }}
            className={isBullet ? "pl-2" : ""}
          >
            {renderInline(isBullet ? trimmed.slice(2) : trimmed)}
          </p>
        );
      })}
    </div>
  );
}
