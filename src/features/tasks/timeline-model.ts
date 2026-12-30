import { parseDateOnly } from "@/lib/format";
import type { Task } from "@/lib/types";

const DAY = 86_400_000;
const EDGE_PADDING = 2 * DAY;
const MIN_SPAN = 7 * DAY;
const MAX_TICKS = 10;
const TICK_STEPS = [1, 2, 7, 14, 30, 60, 90];
const LARGEST_STEP = 120;

export interface TimelineMarker {
  date: string;
  label: string;
  tone: "mint" | "coral" | "accent";
}

interface TimelineInput {
  tasks: Task[];
  markers: TimelineMarker[];
  rangeStart?: string | null;
  rangeEnd?: string | null;
  today: number;
}

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** A date-only or full timestamp as the start of that local day. */
export const asDay = (value: string) => startOfDay(value.length === 10 ? parseDateOnly(value) : new Date(value));

/** When a task's bar ends: the day it was finished, else its due date, else today. */
function finishOf(task: Task, today: number): number {
  if (task.status === "done" && task.completed_at) return asDay(task.completed_at);
  return task.due_date ? asDay(task.due_date) : today;
}

function toRow(task: Task, today: number) {
  const start = asDay(task.created_at);
  return {
    task,
    start,
    end: Math.max(finishOf(task, today), start),
    overdue: task.status !== "done" && task.due_date !== null && asDay(task.due_date) < today,
  };
}

/** Gridlines spaced so at most about ten fit, whatever the span. */
function ticksBetween(min: number, max: number): number[] {
  const step = DAY * (TICK_STEPS.find((days) => (max - min) / (days * DAY) <= MAX_TICKS) ?? LARGEST_STEP);
  const ticks: number[] = [];
  for (let tick = Math.ceil(min / step) * step; tick <= max; tick += step) ticks.push(tick);
  return ticks;
}

/** Rows, gridlines and the date axis for the task timeline. */
export function buildTimeline({ tasks, markers, rangeStart, rangeEnd, today }: TimelineInput) {
  const rows = tasks.map((task) => toRow(task, today)).sort((a, b) => a.start - b.start || a.end - b.end);
  const range = [rangeStart, rangeEnd].filter((date) => date != null).map(asDay);
  const points = [today, ...range, ...rows.flatMap((row) => [row.start, row.end]), ...markers.map((marker) => asDay(marker.date))];

  const min = Math.min(...points) - EDGE_PADDING;
  const span = Math.max(Math.max(...points) + EDGE_PADDING - min, MIN_SPAN);

  return {
    rows,
    ticks: ticksBetween(min, min + span),
    /** Position on the axis, 0 to 100. */
    percent: (time: number) => ((time - min) / span) * 100,
  };
}
