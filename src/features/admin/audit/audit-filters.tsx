import { SearchInput } from "@/components/ui/search-input";
import { SelectField } from "@/components/ui/select-field";
import { useApi } from "@/hooks/use-api";
import { displayName, type Profile } from "@/lib/auth/types";
import type { Page } from "@/lib/types";

const MODULES = ["auth", "project", "task", "note", "snippet", "file", "link", "credential", "build", "tag", "user", "member"].map((module) => ({
  value: module,
  label: module[0].toUpperCase() + module.slice(1),
}));

/** Named like the API's query parameters; empty means "any". */
export interface AuditFilterValues {
  action: string;
  actor_id: string;
  date_from: string;
  date_to: string;
}

export const NO_FILTERS: AuditFilterValues = { action: "", actor_id: "", date_from: "", date_to: "" };

function DateFilter({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-[13px] focus:border-accent focus:ring-2 focus:ring-accent/15 focus:outline-none"
    />
  );
}

interface AuditFiltersProps {
  values: AuditFilterValues;
  onChange: (changes: Partial<AuditFilterValues>) => void;
  query: string;
  onQuery: (query: string) => void;
}

export function AuditFilters({ values, onChange, query, onQuery }: AuditFiltersProps) {
  const { data: users } = useApi<Page<Profile>>("/admin/users", { limit: 100 });
  const userOptions = (users?.items ?? []).map((user) => ({ value: user.id, label: displayName(user) }));
  return (
    <>
      <SelectField aria-label="Module" placeholder="All modules" value={values.action} onChange={(event) => onChange({ action: event.target.value })} options={MODULES} />
      <SelectField aria-label="User" placeholder="All users" value={values.actor_id} onChange={(event) => onChange({ actor_id: event.target.value })} options={userOptions} />
      <DateFilter label="From date" value={values.date_from} onChange={(date_from) => onChange({ date_from })} />
      <DateFilter label="To date" value={values.date_to} onChange={(date_to) => onChange({ date_to })} />
      <SearchInput value={query} onValueChange={onQuery} placeholder="Search by item name" />
    </>
  );
}
