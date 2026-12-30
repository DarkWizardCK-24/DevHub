import { CalendarDays, ExternalLink, GitBranch, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { PRIORITY } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { completionPct, dueOf, hoursLabel } from "../health";
import { ProjectThumbnail } from "../thumbnail/project-thumbnail";
import { HealthBadge, ProjectMonogram, ProjectStatusBadge } from "./project-parts";

function ExternalUrl({ href, icon: Icon, children }: { href: string | null; icon: LucideIcon; children: ReactNode }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-muted hover:text-accent">
      <Icon className="size-4" /> {children}
    </a>
  );
}

function PlannedDates({ project }: { project: Project }) {
  if (!project.start_date && !project.target_date) return null;
  const due = dueOf(project);
  return (
    <span className={cn("flex items-center gap-1.5", due?.overdue ? "text-coral" : "text-muted")}>
      <CalendarDays className="size-4" />
      {formatDate(project.start_date, { dateStyle: "medium" }) || "No start"} → {formatDate(project.target_date, { dateStyle: "medium" }) || "No target"}
      {due && <span className="text-faint">({due.text})</span>}
    </span>
  );
}

function Fact({ label, alert = false, children }: { label: string; alert?: boolean; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-6">
      <dt className="text-muted">{label}</dt>
      <dd className={cn("tabular-nums", alert && "text-coral")}>{children}</dd>
    </div>
  );
}

/** Header of the project page: artwork, identity, dates and headline numbers. */
export function ProjectHero({ project, actions }: { project: Project; actions: ReactNode }) {
  return (
    <Card className="relative mb-6 overflow-hidden">
      <ProjectThumbnail projectId={project.id} className="h-28 md:h-32" />

      <div className="px-5 pb-5 md:px-7 md:pb-6">
        <div className="relative z-10 -mt-9 flex items-end justify-between gap-4">
          <ProjectMonogram project={project} className="size-[72px] rounded-3xl border-[5px] text-3xl shadow-pop" />
          <div className="flex gap-2 pb-1">{actions}</div>
        </div>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <HealthBadge project={project} />
              <ProjectStatusBadge project={project} />
              <Badge tone={PRIORITY[project.priority].tone}>{PRIORITY[project.priority].label} priority</Badge>
              {project.category && <span className="text-sm text-muted">{project.category}</span>}
            </div>
            <h1 className="mt-2.5 text-[30px] leading-tight font-medium tracking-[-0.04em] md:text-[38px]">{project.name}</h1>
            {project.description && <p className="mt-2 max-w-prose whitespace-pre-line text-[15px] leading-relaxed text-muted">{project.description}</p>}
            {project.technologies.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => <span key={tech} className="rounded-full border border-line/60 bg-surface-2 px-2.5 py-0.5 text-xs text-muted">{tech}</span>)}
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <ExternalUrl href={project.github_url} icon={GitBranch}>Repository</ExternalUrl>
              <ExternalUrl href={project.live_url} icon={ExternalLink}>Live site</ExternalUrl>
              <PlannedDates project={project} />
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-[auto_1fr] items-center gap-x-5 rounded-2xl border border-line/60 bg-surface-2/50 p-4 lg:min-w-72">
            <ProgressRing value={completionPct(project)} size={76} stroke={6} />
            <dl className="space-y-1.5 text-sm">
              <Fact label="Tasks done">{project.done_tasks}/{project.total_tasks}</Fact>
              <Fact label="Overdue" alert={project.overdue_tasks > 0}>{project.overdue_tasks}</Fact>
              <Fact label="Est. → actual">{hoursLabel(project.estimated_minutes)} → {hoursLabel(project.actual_minutes)}</Fact>
            </dl>
          </div>
        </div>
      </div>
    </Card>
  );
}
