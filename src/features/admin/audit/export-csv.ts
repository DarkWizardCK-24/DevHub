import type { AuditEntry } from "@/lib/types";

const COLUMNS: { header: string; value: (entry: AuditEntry) => string | null | undefined }[] = [
  { header: "timestamp", value: (entry) => entry.created_at },
  { header: "actor", value: (entry) => entry.actor?.email },
  { header: "action", value: (entry) => entry.action },
  { header: "entity_type", value: (entry) => entry.entity_type },
  { header: "entity", value: (entry) => entry.entity_label },
  { header: "project", value: (entry) => entry.project_name },
  { header: "ip", value: (entry) => entry.ip },
  { header: "user_agent", value: (entry) => entry.user_agent },
  { header: "details", value: (entry) => JSON.stringify(entry.metadata) },
];

/** Quotes a cell. Text a spreadsheet would run as a formula gets a leading apostrophe: item names are typed by users. */
function toCell(value: string | null | undefined): string {
  const text = value ?? "";
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

function toCsv(entries: AuditEntry[]): string {
  const rows = entries.map((entry) => COLUMNS.map((column) => toCell(column.value(entry))).join(","));
  return [COLUMNS.map((column) => column.header).join(","), ...rows].join("\n");
}

/** Downloads the given entries as a CSV file. */
export function exportCsv(entries: AuditEntry[]) {
  const url = URL.createObjectURL(new Blob([toCsv(entries)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `devhub-audit-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
