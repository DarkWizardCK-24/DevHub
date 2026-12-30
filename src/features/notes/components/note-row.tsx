import { FileText } from "lucide-react";
import Link from "next/link";
import { ProjectBadge } from "@/components/shared/project-badge";
import { Chip } from "@/components/ui/chip";
import { PinnedIcon } from "@/components/ui/pinned-icon";
import { timeAgo } from "@/lib/format";
import type { NoteSummary } from "@/lib/types";

/** One note in the list layout, with its first lines. */
export function NoteRow({ note, showProject }: { note: NoteSummary; showProject: boolean }) {
  return (
    <li>
      <Link href={`/notes/${note.id}`} className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-2/70">
        <span className="mt-0.5 grid size-8.5 shrink-0 place-items-center rounded-lg border border-sky/20 bg-sky-soft text-sky">
          <FileText className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {note.is_pinned && <PinnedIcon className="size-3.5" />}
            <p className="truncate font-sans text-sm font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">{note.title}</p>
            {note.folder && <Chip className="shrink-0">{note.folder}</Chip>}
          </div>
          {note.excerpt && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{note.excerpt}</p>}
          <div className="mt-1.5 flex items-center gap-3">
            {showProject && <ProjectBadge project={note.project} asLink={false} />}
            <span className="text-xs text-faint">Edited {timeAgo(note.updated_at)}</span>
          </div>
        </div>
      </Link>
    </li>
  );
}

/** One note as a single line, for the compact layout. */
export function NoteCompactRow({ note, showProject }: { note: NoteSummary; showProject: boolean }) {
  return (
    <li>
      <Link href={`/notes/${note.id}`} className="group flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-surface-2/70">
        <FileText className="size-3.5 shrink-0 text-sky" />
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          {note.is_pinned && <PinnedIcon />}
          <span className="truncate font-medium text-ink group-hover:text-accent">{note.title}</span>
        </span>
        {note.folder && <span className="hidden w-28 shrink-0 truncate text-xs text-muted sm:block">{note.folder}</span>}
        {showProject && <span className="hidden w-36 shrink-0 truncate md:block"><ProjectBadge project={note.project} asLink={false} /></span>}
        <span className="w-20 shrink-0 text-right text-xs text-faint">{timeAgo(note.updated_at)}</span>
      </Link>
    </li>
  );
}
