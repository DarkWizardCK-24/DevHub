/** Mirrors backend `app/modules/dashboard/schemas.py`. */
import type { ActivityItem } from "./activity";
import type { Build } from "./builds";
import type { Project } from "./projects";
import type { Task } from "./tasks";

export interface DashboardData {
  stats: { open_tasks: number; active_projects: number; builds_this_week: number; notes: number };
  activity_rail: number[];
  due_tasks: Task[];
  projects: Project[];
  builds: Build[];
  activity: ActivityItem[];
}
