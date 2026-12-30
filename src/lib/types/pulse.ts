/** Mirrors backend `app/modules/projects/pulse/schemas.py`. */
import type { BuildStatus, Platform } from "./builds";
import type { TaskStatus } from "./tasks";

export type Health = "on_track" | "at_risk" | "off_track" | "completed" | "not_started";

export interface Pulse {
  health: Health;
  health_reasons: string[];
  schedule: {
    start_date: string | null;
    target_date: string | null;
    total_days: number | null;
    elapsed_days: number | null;
    days_left: number | null;
    elapsed_pct: number | null;
  };
  tasks: {
    total: number;
    done: number;
    open: number;
    overdue: number;
    due_this_week: number;
    unestimated: number;
    by_status: Partial<Record<TaskStatus, number>>;
    completion_pct: number;
  };
  effort: {
    estimated_minutes: number;
    actual_minutes: number;
    remaining_minutes: number;
    forecast_minutes: number;
    accuracy_ratio: number | null;
    variance_minutes: number;
  };
  velocity: { done_last_14d: number; per_week: number; projected_finish: string | null };
  weeks: { week_start: string; created: number; completed: number; scope_total: number; done_total: number }[];
  builds: { id: string; version: string; platform: Platform; status: BuildStatus; at: string }[];
}
