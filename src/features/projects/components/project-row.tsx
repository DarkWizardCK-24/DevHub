import { AlertTriangle, CalendarDays } from "lucide-react";
import Link from "next/link";
import { PinnedIcon } from "@/components/ui/pinned-icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { completionPct } from "../health";
import { ProjectThumbnail } from "../thumbnail/project-thumbnail";
import { DueText } from "./due-text";
import { ProjectBadges, projectSummary } from "./project-parts";

/** One project in the list layout. */
export function ProjectRow({ project }: { project: Project }) {
  const done = completionPct(project);
  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line/70 bg-surface p-3.5 shadow-card transition-all hover:border-line-strong hover:shadow-pop"
    >
      <ProjectThumbnail projectId={project.id} className="size-14 shrink-0 rounded-xl shadow-card ring-1 ring-black/5" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {project.is_pinned && <PinnedIcon className="size-3.5" />}
          <h3 className="truncate text-[15px] font-medium tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">{project.name}</h3>
        </div>
        <p className="mt-0.5 truncate text-xs text-muted">{projectSummary(project)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5"><ProjectBadges project={project} /></div>
      </div>
      <div className="hidden w-44 shrink-0 md:block">
        <div className="flex items-center justify-between text-[11px] text-muted">
          <span>{project.done_tasks}/{project.total_tasks} tasks</span>
          <span className="tabular-nums">{done}%</span>
        </div>
        <ProgressBar value={done} className="mt-1.5 h-2" barClassName={cn("transition-all duration-700", done === 100 ? "bg-mint" : "bg-accent-grad")} />
      </div>
      <div className="hidden w-36 shrink-0 text-right text-xs lg:block">
        <p className="flex items-center justify-end gap-1 text-muted"><CalendarDays className="size-3.5" /><DueText project={project} /></p>
        {project.overdue_tasks > 0 ? (
          <p className="mt-1 flex items-center justify-end gap-1 font-medium text-coral"><AlertTriangle className="size-3.5" /> {project.overdue_tasks} overdue</p>
        ) : (
          <p className="mt-1 text-faint">{project.open_tasks} open</p>
        )}
      </div>
      <span className="shrink-0 text-right text-xs tabular-nums text-muted md:hidden">{done}%</span>
    </Link>
  );
}
