import { KeyRound } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, MetaBadge } from "@/components/ui/badge";
import { copyToClipboard } from "@/components/ui/copy-button";
import { ENVIRONMENT } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import type { Credential } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import type { VaultKind } from "../kinds";

/** What the grid, list and table layouts each receive for one credential. */
export interface CredentialItemProps {
  credential: Credential;
  kind: VaultKind;
  showProject: boolean;
  menu: ReactNode;
}

/** Name with its role and environment badges. */
export function CredentialTitle({ credential, kind }: { credential: Credential; kind: VaultKind }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="font-sans text-sm font-semibold tracking-tight text-ink">{credential.name}</p>
      {kind === "accounts" && credential.account_role && <Badge tone="iris">{credential.account_role}</Badge>}
      <MetaBadge meta={ENVIRONMENT[credential.environment]} />
    </div>
  );
}

export function CredentialAvatar({ name, kind }: { name: string; kind: VaultKind }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl border text-[12px] font-semibold", kind === "accounts" ? "border-iris/20 bg-iris-soft text-iris" : "border-accent/20 bg-accent-soft text-accent")}>
      {kind === "accounts" ? initials(name) : <KeyRound className="size-4" />}
    </span>
  );
}

/** The non-secret email or variable name; click to copy. */
export function Identifier({ value }: { value: string | null }) {
  if (!value) return null;
  return (
    <button type="button" onClick={() => copyToClipboard(value)} className="max-w-full truncate font-mono text-xs text-muted hover:text-ink" title="Click to copy">
      {value}
    </button>
  );
}

export const lastRevealed = ({ last_revealed_at }: Credential) => (last_revealed_at ? `Revealed ${timeAgo(last_revealed_at)}` : "Never revealed");
