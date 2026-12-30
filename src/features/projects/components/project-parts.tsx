import { MetaBadge } from "@/components/ui/badge";
import { PRIORITY, PROJECT_STATUS } from "@/lib/constants";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { HEALTH, cardHealth } from "../health";

/** Small pieces shared by the project card, row, table and detail header. */

export const HealthBadge = ({ project }: { project: Project }) => <MetaBadge meta={HEALTH[cardHealth(project)]} dot />;

export const ProjectStatusBadge = ({ project }: { project: Project }) => <MetaBadge meta={PROJECT_STATUS[project.status]} />;

/** Health, status and, when it stands out, priority. */
export function ProjectBadges({ project }: { project: Project }) {
  return (
    <>
      <HealthBadge project={project} />
      <ProjectStatusBadge project={project} />
      {project.priority !== "medium" && <MetaBadge meta={PRIORITY[project.priority]} />}
    </>
  );
}

/** The project's initial on its color. */
export function ProjectMonogram({ project, className }: { project: Project; className?: string }) {
  return (
    <div className={cn("grid place-items-center border-surface font-medium text-white", className)} style={{ backgroundColor: project.color }}>
      {project.name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export const projectSummary = (project: Project) => project.description || project.category || "No description yet.";
