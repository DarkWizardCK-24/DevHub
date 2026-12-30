import { FileText } from "lucide-react";
import Link from "next/link";
import { ProjectBadge } from "@/components/shared/project-badge";
import { Chip } from "@/components/ui/chip";
import { PinnedIcon } from "@/components/ui/pinned-icon";
import { timeAgo } from "@/lib/format";
import type { NoteSummary } from "@/lib/types";

/** One note in the grid layout. */
export function NoteCard({ note, showProject }: { note: NoteSummary; showProject: boolean }) {
  return (
    <Link href={`/notes/${note.id}`} className="group flex flex-col rounded-[var(--radius-card)] border border-line/70 bg-surface p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-pop">
      <div className="flex items-start gap-2.5">
        <span className="grid size-8.5 shrink-0 place-items-center rounded-lg border border-sky/20 bg-sky-soft text-sky"><FileText className="size-4" /></span>
        <p className="line-clamp-2 min-w-0 flex-1 font-sans text-sm font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">{note.title}</p>
        {note.is_pinned && <PinnedIcon className="size-3.5" />}
      </div>
      <p className="mt-3 line-clamp-4 flex-1 text-xs leading-relaxed text-muted">{note.excerpt || "No content yet."}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {note.folder && <Chip>{note.folder}</Chip>}
        {showProject && <ProjectBadge project={note.project} asLink={false} />}
        <span className="ml-auto text-xs text-faint">{timeAgo(note.updated_at)}</span>
      </div>
    </Link>
  );
}
