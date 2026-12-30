import { FolderKanban } from "lucide-react";
import Link from "next/link";
import { FolderIllustration } from "@/components/illustrations";
import { ProgressRing } from "@/components/ui/progress-ring";
import type { Project } from "@/lib/types";
import { WidgetCard } from "./widget-card";

export function ProjectsWidget({ projects }: { projects?: Project[] }) {
  return (
    <WidgetCard
      title="Active projects"
      icon={<FolderKanban />}
      href="/projects"
      items={projects}
      empty={{ illustration: <FolderIllustration />, title: "No active projects", description: "Create a project to group its tasks, notes, links and builds." }}
    >
      {(items) => (
        <ul className="grid gap-2 px-4 pb-4 sm:grid-cols-2">
          {items.map((project) => (
            <li key={project.id}>
              <Link
                href={`/projects/${project.id}`}
                className="group flex items-center gap-3 rounded-xl border border-line/70 bg-surface-2/40 p-3 transition-all duration-200 hover:border-line-strong hover:bg-surface-2 hover:shadow-xs"
              >
                <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: project.color }} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">{project.name}</p>
                  <p className="text-xs text-muted">{project.open_tasks} open tasks</p>
                </div>
                <ProgressRing value={project.progress} size={38} stroke={3.5} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}
