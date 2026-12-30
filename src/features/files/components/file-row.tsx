import { Download } from "lucide-react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { Button } from "@/components/ui/button";
import { FILE_CATEGORY } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import { formatBytes } from "@/lib/utils";
import { openFile } from "../file-actions";
import type { FileItemProps } from "./file-card";
import { FileIcon } from "./file-icon";

/** One file in the list layout. */
export function FileRow({ file, showProject, menu }: FileItemProps) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <button type="button" onClick={() => openFile(file.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left" title="Open">
        <FileIcon category={file.category} />
        <div className="min-w-0">
          <p className="truncate font-medium hover:text-accent">{file.name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-faint">
            <span>{FILE_CATEGORY[file.category]}</span>
            <span>{formatBytes(file.size_bytes)}</span>
            <span>{timeAgo(file.created_at)}</span>
            {showProject && <ProjectBadge project={file.project} asLink={false} />}
          </div>
          {file.description && <p className="mt-0.5 truncate text-sm text-muted">{file.description}</p>}
        </div>
      </button>
      <Button size="icon" variant="ghost" aria-label={`Download ${file.name}`} onClick={() => openFile(file.id, { download: true })} className="hidden sm:inline-flex">
        <Download className="size-4" />
      </Button>
      {menu}
    </li>
  );
}

/** One file as a single line, for the compact layout. */
export function FileCompactRow({ file, showProject, menu }: FileItemProps) {
  return (
    <li className="flex items-center gap-3 px-4 py-1.5 text-sm">
      <button type="button" onClick={() => openFile(file.id)} className="min-w-0 flex-1 truncate text-left font-medium hover:text-accent" title="Open">{file.name}</button>
      <span className="hidden w-24 shrink-0 text-xs text-muted sm:block">{FILE_CATEGORY[file.category]}</span>
      {showProject && <span className="hidden w-36 shrink-0 truncate md:block"><ProjectBadge project={file.project} asLink={false} /></span>}
      <span className="w-16 shrink-0 text-right text-xs tabular-nums text-faint">{formatBytes(file.size_bytes)}</span>
      <span className="hidden w-20 shrink-0 text-right text-xs text-faint sm:block">{timeAgo(file.created_at)}</span>
      {menu}
    </li>
  );
}
