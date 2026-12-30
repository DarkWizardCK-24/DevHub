import { CodeXml, FileText, FolderKanban, Link2, ListChecks, Package, Paperclip, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { SearchEntity, SearchResult } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ResultType {
  label: string;
  icon: LucideIcon;
  tone: string;
  href: (result: SearchResult) => string;
}

/** Items without a page of their own open the list they're in: the project's tab, or the main one. */
const listHref = (tab: string) => ({ project_id }: SearchResult) => (project_id ? `/projects/${project_id}?tab=${tab}` : `/${tab}`);

export const RESULT_TYPES: Record<SearchEntity, ResultType> = {
  project: { label: "Project", icon: FolderKanban, tone: "bg-iris-soft text-iris", href: ({ id }) => `/projects/${id}` },
  task: { label: "Task", icon: ListChecks, tone: "bg-accent-soft text-accent", href: ({ id }) => `/tasks?task=${id}` },
  note: { label: "Note", icon: FileText, tone: "bg-sky-soft text-sky", href: ({ id }) => `/notes/${id}` },
  snippet: { label: "Snippet", icon: CodeXml, tone: "bg-mint-soft text-mint", href: ({ id }) => `/snippets?snippet=${id}` },
  file: { label: "File", icon: Paperclip, tone: "bg-sky-soft text-sky", href: listHref("files") },
  link: { label: "Link", icon: Link2, tone: "bg-raised text-ink", href: listHref("links") },
  build: { label: "Build", icon: Package, tone: "bg-accent-soft text-accent", href: listHref("builds") },
};

export function SearchResultRow({ result }: { result: SearchResult }) {
  const { label, icon: Icon, tone, href } = RESULT_TYPES[result.type];
  return (
    <li>
      <Link href={href(result)} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2">
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", tone)}>
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{result.title}</p>
          <div className="flex items-center gap-2 text-xs text-faint">
            <span className="font-medium text-muted">{label}</span>
            {result.subtitle && <span className="truncate">{result.subtitle.replaceAll("_", " ")}</span>}
            {result.project_name && result.type !== "project" && (
              <span className="flex items-center gap-1 truncate">
                <span className="size-1.5 rounded-full" style={{ backgroundColor: result.project_color ?? undefined }} />
                {result.project_name}
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
}
