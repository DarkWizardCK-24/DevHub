import type { ReactNode } from "react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { TagChip } from "@/components/shared/tag-picker";
import { Card } from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";
import { timeAgo } from "@/lib/format";
import type { Snippet } from "@/lib/types";
import { LanguageDot } from "./language-dot";

/** One snippet in the grid layout, with the first lines of its code. */
export function SnippetCard({ snippet, actions, onOpen }: { snippet: Snippet; actions: ReactNode; onOpen: () => void }) {
  return (
    <Card className="flex flex-col border-line/80 p-4 transition-all hover:border-line-strong hover:shadow-xs">
      <div className="flex items-start gap-2">
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <h3 className="truncate font-sans text-sm font-semibold tracking-tight text-ink transition-colors hover:text-accent">{snippet.title}</h3>
          {snippet.description && <p className="mt-0.5 line-clamp-1 text-xs text-muted">{snippet.description}</p>}
        </button>
        {actions}
      </div>
      <CodeBlock code={snippet.code} language={snippet.language} maxLines={12} className="mt-3" />
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <LanguageDot language={snippet.language} />
        <ProjectBadge project={snippet.project} />
        {snippet.tags.map((tag) => <TagChip key={tag.id} tag={tag} />)}
        <span className="ml-auto text-xs text-faint">{timeAgo(snippet.updated_at)}</span>
      </div>
    </Card>
  );
}
