import type { ReactNode } from "react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { TagChip } from "@/components/shared/tag-picker";
import { LANGUAGES } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import type { Snippet } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SnippetRowProps {
  snippet: Snippet;
  compact: boolean;
  actions: ReactNode;
  onOpen: () => void;
}

const firstLine = (code: string) => code.split("\n").find((line) => line.trim()) ?? "";

/** One snippet in the list layout; `compact` keeps it to a single line. */
export function SnippetRow({ snippet, compact, actions, onOpen }: SnippetRowProps) {
  const language = LANGUAGES[snippet.language];
  return (
    <li className={cn("flex items-center gap-3 px-4", compact ? "py-1" : "py-3")}>
      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: language.color }} aria-hidden />
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <p className="truncate text-sm font-medium text-ink hover:text-accent">{snippet.title}</p>
        {!compact && <p className="truncate font-mono text-[11px] text-faint">{snippet.description || firstLine(snippet.code)}</p>}
      </button>
      <span className="hidden w-24 shrink-0 text-xs text-muted sm:block">{language.label}</span>
      <span className="hidden w-36 shrink-0 truncate md:block"><ProjectBadge project={snippet.project} asLink={false} /></span>
      {!compact && <span className="hidden shrink-0 gap-1 lg:flex">{snippet.tags.slice(0, 2).map((tag) => <TagChip key={tag.id} tag={tag} />)}</span>}
      <span className="hidden w-20 shrink-0 text-right text-xs text-faint sm:block">{timeAgo(snippet.updated_at)}</span>
      {actions}
    </li>
  );
}
