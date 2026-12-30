import Link from "next/link";
import { PinnedIcon } from "@/components/ui/pinned-icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { Project } from "@/lib/types";
import { completionPct } from "../health";
import { DueText } from "./due-text";
import { ProjectStatusBadge } from "./project-parts";

function TableRow({ project }: { project: Project }) {
  const done = completionPct(project);
  return (
    <tr className="transition-colors hover:bg-surface-2/60">
      <td className="px-4 py-2">
        <Link href={`/projects/${project.id}`} className="flex items-center gap-2.5 font-medium text-ink hover:text-accent">
          <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: project.color }} aria-hidden />
          <span className="truncate">{project.name}</span>
          {project.is_pinned && <PinnedIcon />}
        </Link>
      </td>
      <td className="px-3 py-2"><ProjectStatusBadge project={project} /></td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-2">
          <ProgressBar value={done} className="h-1.5 w-20" barClassName={done === 100 ? "bg-mint" : "bg-accent"} />
          <span className="text-xs tabular-nums text-muted">{done}%</span>
        </div>
      </td>
      <td className="px-3 py-2 text-xs"><DueText project={project} /></td>
      <td className="px-4 py-2 text-right text-xs tabular-nums text-muted">
        {project.done_tasks}/{project.total_tasks}
        {project.overdue_tasks > 0 && <span className="ml-1.5 font-medium text-coral">{project.overdue_tasks}!</span>}
      </td>
    </tr>
  );
}

/** The compact layout: one line per project. */
export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line/70 bg-surface shadow-card">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-[11px] tracking-wide text-faint uppercase">
            <th className="px-4 py-2.5 font-medium">Project</th>
            <th className="px-3 py-2.5 font-medium">Status</th>
            <th className="px-3 py-2.5 font-medium">Progress</th>
            <th className="px-3 py-2.5 font-medium">Due</th>
            <th className="px-4 py-2.5 text-right font-medium">Tasks</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">
          {projects.map((project) => <TableRow key={project.id} project={project} />)}
        </tbody>
      </table>
    </div>
  );
}
