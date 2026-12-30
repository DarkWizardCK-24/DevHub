import { formatDate } from "@/lib/format";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { dueOf } from "../health";

/** Target date, colored as it gets close or passes. */
export function DueText({ project }: { project: Project }) {
  if (!project.target_date) return <span className="text-faint">–</span>;
  const due = dueOf(project);
  return (
    <span className={cn("whitespace-nowrap", due?.overdue ? "font-medium text-coral" : due?.soon ? "text-amber" : "text-muted")}>
      {due ? due.text : formatDate(project.target_date)}
    </span>
  );
}
