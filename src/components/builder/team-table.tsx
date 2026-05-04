"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2, ClipboardPaste, Sparkles } from "lucide-react";
import { useBuilder } from "@/lib/store/builder-store";
import type { TeamMember } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TEAMS = ["Sales", "Support", "Operations", "Owner", "Other"];

function rowStatus(m: TeamMember): "complete" | "partial" | "empty" {
  if (!m.name.trim()) return "empty";
  const ok = m.email.trim() && m.mobile.trim() && m.team.trim();
  return ok ? "complete" : "partial";
}

export function TeamTable() {
  const { state, dispatch } = useBuilder();
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState("");

  function addRow() {
    dispatch({
      type: "add_member",
      member: { id: uuidv4(), name: "", email: "", mobile: "", team: "" },
    });
  }
  function update(id: string, patch: Partial<TeamMember>) {
    dispatch({ type: "update_member", memberId: id, patch });
  }
  function remove(id: string) {
    dispatch({ type: "delete_member", memberId: id });
  }

  function applyPaste() {
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const fresh: TeamMember[] = lines.map((line) => {
      const cells = line.split(/\t|,|;/).map((c) => c.trim());
      const [name = "", email = "", mobile = "", team = ""] = cells;
      return { id: uuidv4(), name, email, mobile, team };
    });
    dispatch({ type: "set_team", team: [...state.team, ...fresh] });
    setShowPaste(false);
    setPasteText("");
  }

  return (
    <div className="bg-white rounded-2xl border border-border overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <p className="text-xs text-muted-foreground">
          {state.team.length} {state.team.length === 1 ? "person" : "people"}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPaste((v) => !v)}
            className="text-muted-foreground"
          >
            <ClipboardPaste className="size-3.5" /> Paste from CSV
          </Button>
        </div>
      </div>

      {showPaste && (
        <div className="px-4 py-3 border-b border-border bg-secondary/40 space-y-2">
          <p className="text-xs text-muted-foreground">
            Paste rows from Excel or a CSV. Columns: <strong>Name, Email, Mobile, Team</strong> (tab- or comma-separated).
          </p>
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={4}
            className="w-full text-xs font-mono rounded-md border border-input bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Bryan Martin	bryan@acme.com	+1 (415) 555-0142	Sales"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={applyPaste} disabled={!pasteText.trim()}>
              Add rows
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowPaste(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary/40 text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left font-medium px-3 py-2 w-6"></th>
              <th className="text-left font-medium px-3 py-2 min-w-[160px]">Name</th>
              <th className="text-left font-medium px-3 py-2 min-w-[200px]">Email</th>
              <th className="text-left font-medium px-3 py-2 min-w-[160px]">Mobile</th>
              <th className="text-left font-medium px-3 py-2 min-w-[120px]">Team</th>
              <th className="px-3 py-2 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {state.team.map((m) => {
              const status = rowStatus(m);
              return (
                <tr
                  key={m.id}
                  className="border-t border-border hover:bg-accent/30 transition-colors"
                >
                  <td className="px-3 py-1.5">
                    <span
                      className={cn(
                        "inline-block size-2 rounded-full",
                        status === "complete" && "bg-emerald-500",
                        status === "partial" && "bg-amber-400",
                        status === "empty" && "bg-muted"
                      )}
                      title={status}
                    />
                  </td>
                  <td className="px-1 py-0.5">
                    <Cell
                      value={m.name}
                      onChange={(v) => update(m.id, { name: v })}
                      placeholder="Full name"
                      ai={m.aiDrafted}
                    />
                  </td>
                  <td className="px-1 py-0.5">
                    <Cell
                      value={m.email}
                      onChange={(v) => update(m.id, { email: v })}
                      placeholder="email@example.com"
                    />
                  </td>
                  <td className="px-1 py-0.5">
                    <Cell
                      value={m.mobile}
                      onChange={(v) => update(m.id, { mobile: v })}
                      placeholder="+1 (415) …"
                      mono
                    />
                  </td>
                  <td className="px-1 py-0.5">
                    <select
                      value={m.team}
                      onChange={(e) => update(m.id, { team: e.target.value })}
                      className="h-8 w-full text-sm bg-transparent border-0 focus:bg-white focus:ring-2 focus:ring-ring rounded px-2"
                    >
                      <option value="">—</option>
                      {TEAMS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                      {m.team && !TEAMS.includes(m.team) && (
                        <option value={m.team}>{m.team}</option>
                      )}
                    </select>
                  </td>
                  <td className="px-2 py-0.5 text-right">
                    <button
                      onClick={() => remove(m.id)}
                      className="text-muted-foreground/50 hover:text-destructive p-1 rounded hover:bg-destructive/5"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
            <tr className="border-t border-border">
              <td colSpan={6} className="px-3 py-2">
                <button
                  onClick={addRow}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5"
                >
                  <Plus className="size-3.5" /> Add a teammate
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Cell({
  value,
  onChange,
  placeholder,
  mono,
  ai,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  mono?: boolean;
  ai?: boolean;
}) {
  return (
    <div className="relative">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-8 w-full text-sm bg-transparent rounded px-2 border-0 focus:bg-white focus:ring-2 focus:ring-ring focus:outline-none",
          mono && "font-mono text-xs"
        )}
      />
      {ai && value && (
        <Sparkles className="size-3 text-allo-yellow-deep absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-70" />
      )}
    </div>
  );
}
