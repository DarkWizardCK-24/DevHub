/** Mirrors backend `app/modules/tasks/schemas.py`. */
import type { ProjectRef } from "./common";
import type { Priority } from "./projects";
import type { Tag } from "./tags";

export type TaskStatus = "backlog" | "todo" | "in_progress" | "review" | "done";

export interface Task {
  id: string;
  owner_id: string;
  project_id: string | null;
  project: ProjectRef | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  due_date: string | null;
  estimated_minutes: number | null;
  actual_minutes: number | null;
  position: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  tags: Tag[];
}
