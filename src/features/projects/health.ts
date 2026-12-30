import type { LabelMeta } from "@/lib/constants";
import { dueLabel, parseDateOnly } from "@/lib/format";
import type { Health, Project } from "@/lib/types";

export const HEALTH: Record<Health, LabelMeta & { bar: string }> = {
  on_track: { label: "On track", tone: "mint", bar: "bg-mint" },
  at_risk: { label: "At risk", tone: "amber", bar: "bg-amber" },
  off_track: { label: "Off track", tone: "coral", bar: "bg-coral" },
  completed: { label: "Completed", tone: "mint", bar: "bg-mint" },
  not_started: { label: "No tasks yet", tone: "neutral", bar: "bg-line-strong" },
};

/** Percent of tasks done, or the progress set by hand while the project has no tasks. */
export function completionPct({ total_tasks, done_tasks, progress }: Project): number {
  return total_tasks ? Math.round((done_tasks / total_tasks) * 100) : progress;
}

/** Percent of the planned time window that has passed (null without both dates). */
export function elapsedPct(start: string | null, target: string | null): number | null {
  if (!start || !target) return null;
  const from = parseDateOnly(start).getTime();
  const to = parseDateOnly(target).getTime();
  if (to <= from) return null;
  return Math.round(Math.max(0, Math.min(1, (Date.now() - from) / (to - from))) * 100);
}

/** Time left until the target date; null when there is none or the project is finished. */
export const dueOf = ({ target_date, status }: Project) => (target_date && status !== "completed" ? dueLabel(target_date) : null);

/** Lightweight health for list cards, from fields already on the project row. */
export function cardHealth(project: Project): Health {
  if (project.status === "completed") return "completed";
  if (project.total_tasks === 0) return "not_started";
  if (project.overdue_tasks >= 3) return "off_track";
  const elapsed = elapsedPct(project.start_date, project.target_date);
  const gap = elapsed === null ? 0 : elapsed - completionPct(project);
  if (gap > 25) return "off_track";
  if (project.overdue_tasks >= 1 || gap > 10) return "at_risk";
  return "on_track";
}

/** 45 -> "45m", 90 -> "1.5h", 6000 -> "100h", 0 -> "0h". Large values read better in hours. */
export function hoursLabel(minutes: number): string {
  if (minutes <= 0) return "0h";
  if (minutes < 60) return `${minutes}m`;
  const hours = minutes / 60;
  return hours >= 100 ? `${Math.round(hours)}h` : `${Math.round(hours * 10) / 10}h`;
}
