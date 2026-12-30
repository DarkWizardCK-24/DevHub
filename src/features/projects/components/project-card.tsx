import { AlertTriangle, CalendarDays, CheckCircle2, Clock3 } from "lucide-react";
import Link from "next/link";
import { PinnedIcon } from "@/components/ui/pinned-icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ProgressRing } from "@/components/ui/progress-ring";
import { formatDate } from "@/lib/format";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { completionPct, dueOf, elapsedPct, hoursLabel } from "../health";
import { ProjectThumbnail } from "../thumbnail/project-thumbnail";
import { ProjectBadges, ProjectMonogram, projectSummary } from "./project-parts";

const MAX_TECHNOLOGIES = 4;
const SECTION_HEADER = "flex items-center justify-between text-[11px] text-muted";

function TaskStats({ project }: { project: Project }) {
  const { done_tasks: done, total_tasks: total, overdue_tasks: overdue, open_tasks: open } = project;
  const onTime = Math.max(open - overdue, 0);
  const segments = [
    { count: done, className: "bg-mint" },
    { count: onTime, className: "bg-accent/70" },
    { count: overdue, className: "bg-coral" },
  ];
  return (
    <div className="mt-4">
      <div className={SECTION_HEADER}>
        <span className="flex items-center gap-1"><CheckCircle2 className="size-3.5 text-mint" /> {done}/{total} tasks</span>
        {overdue > 0 ? (
          <span className="flex items-center gap-1 font-medium text-coral"><AlertTriangle className="size-3.5" /> {overdue} overdue</span>
        ) : (
          <span>{open} open</span>
        )}
      </div>
      <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-raised" role="img" aria-label={`${done} done, ${onTime} open, ${overdue} overdue`}>
        {total > 0 &&
          segments.map(({ count, className }) => (
            <div key={className} className={cn("transition-all duration-700", className)} style={{ width: `${(count / total) * 100}%` }} />
          ))}
      </div>
    </div>
  );
}

/** Planned dates, with progress drawn over the time that has already passed. */
function Schedule({ project }: { project: Project }) {
  if (!project.start_date && !project.target_date) return null;
  const due = dueOf(project);
  const done = completionPct(project);
  const elapsed = elapsedPct(project.start_date, project.target_date);
  return (
    <div className="mt-3.5">
      <div className={SECTION_HEADER}>
        <span className="flex items-center gap-1"><CalendarDays className="size-3.5" /> {formatDate(project.start_date) || "Start"} → {formatDate(project.target_date) || "Target"}</span>
        {due && <span className={cn("font-medium", due.overdue ? "text-coral" : due.soon ? "text-amber" : "text-faint")}>{due.overdue ? "Target passed" : due.text}</span>}
      </div>
      {elapsed !== null && (
        <div className="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full bg-faint/50" style={{ width: `${elapsed}%` }} />
          <div className={cn("absolute inset-y-0 left-0 rounded-full opacity-90", done >= elapsed - 10 ? "bg-mint" : "bg-amber")} style={{ width: `${done}%` }} />
        </div>
      )}
    </div>
  );
}

function Effort({ estimated, actual }: { estimated: number; actual: number }) {
  if (estimated <= 0 && actual <= 0) return null;
  const max = Math.max(estimated, actual);
  const overEstimate = estimated > 0 && actual > estimated;
  return (
    <div className="mt-3.5">
      <div className={SECTION_HEADER}>
        <span className="flex items-center gap-1"><Clock3 className="size-3.5" /> Effort</span>
        <span className="tabular-nums">{hoursLabel(actual)} / {hoursLabel(estimated)} est.</span>
      </div>
      <div className="mt-1.5 space-y-1">
        <ProgressBar value={(estimated / max) * 100} className="h-1.5" barClassName="bg-sky" />
        <ProgressBar value={(actual / max) * 100} className="h-1.5" barClassName={overEstimate ? "bg-amber" : "bg-accent-grad"} />
      </div>
    </div>
  );
}

function Technologies({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  return (
    <div className="mt-auto flex flex-wrap gap-1 pt-4">
      {names.slice(0, MAX_TECHNOLOGIES).map((name) => (
        <span key={name} className="rounded-full border border-line/60 bg-surface-2 px-2 py-0.5 text-[10px] text-muted">{name}</span>
      ))}
      {names.length > MAX_TECHNOLOGIES && <span className="px-1 py-0.5 text-[10px] text-faint">+{names.length - MAX_TECHNOLOGIES}</span>}
    </div>
  );
}

/** Overview card for the projects grid: identity, health, task stats, schedule and effort at a glance. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line/70 bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-pop"
    >
      <ProjectThumbnail projectId={project.id} className="h-24 [&_svg]:transition-transform [&_svg]:duration-500 group-hover:[&_svg]:scale-110" />

      <div className="relative -mt-7 flex items-end justify-between px-5">
        <ProjectMonogram project={project} className="size-12 rounded-2xl border-4 text-lg shadow-card" />
        <ProgressRing value={completionPct(project)} size={48} stroke={4} className="rounded-full bg-surface" />
      </div>

      <div className="flex flex-1 flex-col px-5 pt-3 pb-5">
        <div className="flex items-center gap-1.5">
          {project.is_pinned && <PinnedIcon className="size-3.5" />}
          <h3 className="truncate text-[16px] font-medium tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">{project.name}</h3>
        </div>
        <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-relaxed text-muted">{projectSummary(project)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5"><ProjectBadges project={project} /></div>

        <TaskStats project={project} />
        <Schedule project={project} />
        <Effort estimated={project.estimated_minutes} actual={project.actual_minutes} />
        <Technologies names={project.technologies} />
      </div>
    </Link>
  );
}
