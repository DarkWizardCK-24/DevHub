import { z } from "zod";
import { PRIORITY, TASK_STATUS, keysOf } from "@/lib/constants";
import { orNull } from "@/lib/forms";
import type { Task, TaskStatus } from "@/lib/types";

const minutes = z.union([z.literal(""), z.coerce.number().int("Whole minutes only").min(0).max(100000)]);

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Give the task a title").max(200),
  description: z.string().max(20000),
  project_id: z.string(),
  status: z.enum(keysOf(TASK_STATUS)),
  priority: z.enum(keysOf(PRIORITY)),
  due_date: z.string(),
  estimated_minutes: minutes,
  actual_minutes: minutes,
  tag_ids: z.array(z.string()).max(20),
});
export type TaskInput = z.input<typeof taskSchema>;
export type TaskValues = z.output<typeof taskSchema>;

/** What a new task starts with, depending on where it was added (a project, a column, a day). */
export interface TaskDefaults {
  projectId?: string;
  status?: TaskStatus;
  dueDate?: string;
}

export const toValues = (task?: Task, defaults: TaskDefaults = {}): TaskInput => ({
  title: task?.title ?? "",
  description: task?.description ?? "",
  project_id: task?.project_id ?? defaults.projectId ?? "",
  status: task?.status ?? defaults.status ?? "todo",
  priority: task?.priority ?? "medium",
  due_date: task?.due_date ?? defaults.dueDate ?? "",
  estimated_minutes: task?.estimated_minutes ?? "",
  actual_minutes: task?.actual_minutes ?? "",
  tag_ids: task?.tags.map((tag) => tag.id) ?? [],
});

export const toPayload = (values: TaskValues) => ({
  ...values,
  description: orNull(values.description),
  project_id: values.project_id || null,
  due_date: values.due_date || null,
  estimated_minutes: values.estimated_minutes === "" ? null : values.estimated_minutes,
  actual_minutes: values.actual_minutes === "" ? null : values.actual_minutes,
});
