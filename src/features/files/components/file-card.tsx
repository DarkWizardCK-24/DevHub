import type { ReactNode } from "react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { FILE_CATEGORY } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import type { StoredFile } from "@/lib/types";
import { formatBytes } from "@/lib/utils";
import { openFile } from "../file-actions";
import { FileIcon } from "./file-icon";

/** What the grid, list and compact layouts each receive for one file. */
export interface FileItemProps {
  file: StoredFile;
  showProject: boolean;
  menu: ReactNode;
}

/** One file in the grid layout. */
export function FileCard({ file, showProject, menu }: FileItemProps) {
  return (
    <li className="group relative flex flex-col rounded-2xl border border-line/70 bg-surface-2/40 p-3 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-pop">
      <button type="button" onClick={() => openFile(file.id)} className="flex flex-col text-left" title="Open">
        <span className="grid h-24 place-items-center rounded-xl bg-surface"><FileIcon category={file.category} /></span>
        <p className="mt-3 truncate pr-7 text-sm font-medium group-hover:text-accent">{file.name}</p>
        <p className="mt-0.5 text-xs text-faint">{FILE_CATEGORY[file.category]} · {formatBytes(file.size_bytes)} · {timeAgo(file.created_at)}</p>
      </button>
      {file.description && <p className="mt-1 line-clamp-2 text-xs text-muted">{file.description}</p>}
      {showProject && <div className="mt-2"><ProjectBadge project={file.project} asLink={false} /></div>}
      <div className="absolute top-2 right-2">{menu}</div>
    </li>
  );
}
