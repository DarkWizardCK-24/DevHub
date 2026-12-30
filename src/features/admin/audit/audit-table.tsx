"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { describeActivity } from "@/features/activity/describe";
import type { Tone } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import type { AuditEntry } from "@/lib/types";
import { cn } from "@/lib/utils";
import { browserName } from "./browser-name";

const COLUMNS = ["When", "User", "Action", "Item", "From"];

const VERB_TONE: Record<string, Tone> = {
  created: "mint",
  added: "mint",
  uploaded: "mint",
  completed: "mint",
  login: "sky",
  updated: "accent",
  reopened: "amber",
  revealed: "amber",
  rotated: "amber",
  password_reset: "amber",
  deleted: "coral",
};

/** Actions are "<module>.<verb>", e.g. "task.created". */
const toneOf = (action: string): Tone => VERB_TONE[action.split(".")[1]] ?? "neutral";

function EntryDetails({ entry }: { entry: AuditEntry }) {
  const { id, entity_id, user_agent, metadata } = entry;
  return (
    <tr className="bg-surface-2/40">
      <td colSpan={COLUMNS.length + 1} className="px-4 py-3 text-xs">
        <p className="mb-2 text-muted">{describeActivity({ ...entry, actor_name: entry.actor?.name ?? null, project: null })}</p>
        <pre className="overflow-x-auto rounded-xl bg-surface p-3 font-mono text-[11px] leading-relaxed text-muted">
          {JSON.stringify({ id, entity_id, user_agent, ...metadata }, null, 2)}
        </pre>
      </td>
    </tr>
  );
}

function EntryRow({ entry, expanded, onToggle }: { entry: AuditEntry; expanded: boolean; onToggle: () => void }) {
  const { actor } = entry;
  return (
    <>
      <tr className="cursor-pointer align-top transition-colors hover:bg-surface-2/50" onClick={onToggle}>
        <td className="px-4 py-3 whitespace-nowrap">
          <time dateTime={entry.created_at} className="text-[13px] tabular-nums">{formatDateTime(entry.created_at)}</time>
        </td>
        <td className="px-4 py-3">
          <p className="text-[13px]">{actor?.name || actor?.email.split("@")[0] || "System"}</p>
          <p className="text-[11px] text-faint">{actor?.email}</p>
        </td>
        <td className="px-4 py-3"><Badge tone={toneOf(entry.action)}>{entry.action}</Badge></td>
        <td className="max-w-[260px] px-4 py-3">
          <p className="truncate text-[13px]">{entry.entity_label ?? "—"}</p>
          <p className="truncate text-[11px] text-faint">{entry.project_name && `${entry.project_name} · `}{entry.entity_type}</p>
        </td>
        <td className="px-4 py-3 text-[12px] whitespace-nowrap text-muted">
          <p className="tabular-nums">{entry.ip ?? "—"}</p>
          <p className="text-[11px] text-faint">{browserName(entry.user_agent)}</p>
        </td>
        <td className="pr-3">
          <button type="button" aria-expanded={expanded} aria-label="Details" className="grid place-items-center">
            <ChevronDown className={cn("size-4 text-faint transition-transform", expanded && "rotate-180")} />
          </button>
        </td>
      </tr>
      {expanded && <EntryDetails entry={entry} />}
    </>
  );
}

/** Audit entries, newest first; a row opens to show everything recorded about it. */
export function AuditTable({ entries, stale }: { entries: AuditEntry[]; stale: boolean }) {
  const [openId, setOpenId] = useState<number | null>(null);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-2/50 text-[11px] tracking-[0.12em] text-faint uppercase">
            {COLUMNS.map((column) => <th key={column} className="px-4 py-2.5 font-medium">{column}</th>)}
            <th className="w-8" />
          </tr>
        </thead>
        <tbody className={cn("divide-y divide-line/70", stale && "opacity-60")}>
          {entries.map((entry) => {
            const expanded = entry.id === openId;
            return <EntryRow key={entry.id} entry={entry} expanded={expanded} onToggle={() => setOpenId(expanded ? null : entry.id)} />;
          })}
        </tbody>
      </table>
    </div>
  );
}
