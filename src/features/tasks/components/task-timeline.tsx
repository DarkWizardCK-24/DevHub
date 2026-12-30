"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { TASK_STATUS_ORDER } from "@/lib/constants";
import { formatDate, minutesLabel, toDateOnly } from "@/lib/format";
import type { Task, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { asDay, buildTimeline, startOfDay, type TimelineMarker } from "../timeline-model";

const BAR: Record<TaskStatus, string> = {
  backlog: "bg-faint/60",
  todo: "bg-sky",
  in_progress: "bg-accent-grad",
  review: "bg-iris",
  done: "bg-mint",
};
const MARKER = { mint: "bg-mint", coral: "bg-coral", accent: "bg-accent" };
const NO_MARKERS: TimelineMarker[] = [];
const MIN_BAR_PERCENT = 1.2;
const LABEL_FROM_PERCENT = 9;

type Timeline = ReturnType<typeof buildTimeline>;

const at = (percent: number) => ({ left: `${percent}%` });
/** A local day as "Jan 5", whatever time zone the viewer is in. */
const dayLabel = (time: number) => formatDate(toDateOnly(new Date(time)));

function Axis({ timeline }: { timeline: Timeline }) {
  return (
    <div className="grid grid-cols-[220px_1fr] border-b border-line bg-surface-2/50">
      <div className="px-4 py-2.5 text-[11px] font-medium tracking-[0.12em] text-faint uppercase">Task</div>
      <div className="relative h-9">
        {timeline.ticks.map((tick) => (
          <span key={tick} className="absolute top-0 flex h-full items-center border-l border-line pl-1.5 text-[10px] text-faint" style={at(timeline.percent(tick))}>
            {dayLabel(tick)}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Gridlines, the project's own start/target dates and the "today" line, behind the rows. */
function Guides({ timeline, today, rangeStart, rangeEnd }: { timeline: Timeline; today: number; rangeStart?: string | null; rangeEnd?: string | null }) {
  return (
    <li aria-hidden className="pointer-events-none absolute inset-y-0 right-0 left-[220px]">
      {timeline.ticks.map((tick) => <span key={tick} className="absolute inset-y-0 border-l border-line/60" style={at(timeline.percent(tick))} />)}
      {rangeStart && <span className="absolute inset-y-0 border-l-2 border-dashed border-accent/40" style={at(timeline.percent(asDay(rangeStart)))} />}
      {rangeEnd && <span className="absolute inset-y-0 border-l-2 border-dashed border-coral/40" style={at(timeline.percent(asDay(rangeEnd)))} />}
      <span className="absolute inset-y-0 z-10 border-l-2 border-accent" style={at(timeline.percent(today))}>
        <span className="absolute -top-px -left-px rounded-br-md bg-accent px-1.5 py-0.5 text-[9px] font-medium text-accent-ink">Today</span>
      </span>
    </li>
  );
}

function effortLabel(task: Task) {
  const estimate = task.estimated_minutes ? `${minutesLabel(task.estimated_minutes)} est.` : "No estimate";
  return task.actual_minutes ? `${estimate} · ${minutesLabel(task.actual_minutes)} logged` : estimate;
}

function Row({ row, timeline, showProject, onOpen }: { row: Timeline["rows"][number]; timeline: Timeline; showProject: boolean; onOpen: () => void }) {
  const { task, start, end, overdue } = row;
  const left = timeline.percent(start);
  const width = Math.max(timeline.percent(end) - left, MIN_BAR_PERCENT);
  return (
    <li className="grid grid-cols-[220px_1fr] border-b border-line/60 last:border-0">
      <button type="button" onClick={onOpen} className="min-w-0 px-4 py-2 text-left hover:bg-surface-2/60" title={task.title}>
        <p className={cn("truncate text-[13px]", task.status === "done" && "text-muted line-through decoration-faint")}>{task.title}</p>
        <p className="truncate text-[11px] text-faint">
          {showProject && task.project && `${task.project.name} · `}
          {effortLabel(task)}
        </p>
      </button>
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`${task.title}: ${dayLabel(start)} to ${dayLabel(end)}`}
          className={cn(
            "absolute top-1/2 h-5 -translate-y-1/2 rounded-full shadow-card transition-[filter,transform] hover:brightness-110 active:scale-y-95",
            overdue ? "bg-coral" : BAR[task.status],
          )}
          style={{ ...at(left), width: `${width}%` }}
        >
          {width > LABEL_FROM_PERCENT && <span className="block truncate px-2.5 text-left text-[10px] font-medium text-white/95">{dayLabel(end)}</span>}
        </button>
      </div>
    </li>
  );
}

function MarkerRow({ markers, timeline }: { markers: TimelineMarker[]; timeline: Timeline }) {
  if (markers.length === 0) return null;
  return (
    <li className="grid grid-cols-[220px_1fr] bg-surface-2/40">
      <p className="px-4 py-2 text-[11px] font-medium tracking-[0.12em] text-faint uppercase">Builds</p>
      <div className="relative h-9">
        {markers.map((marker, index) => (
          <span
            key={`${marker.date}-${index}`}
            title={`${marker.label} · ${formatDate(marker.date)}`}
            className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[3px] ring-2 ring-surface", MARKER[marker.tone])}
            style={at(timeline.percent(asDay(marker.date)))}
          />
        ))}
      </div>
    </li>
  );
}

function Legend({ hasRange }: { hasRange: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line px-4 py-2.5 text-[11px] text-muted">
      {TASK_STATUS_ORDER.map((status) => (
        <span key={status} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-full", BAR[status])} />
          {status.replace("_", " ")}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-coral" /> overdue
      </span>
      {hasRange && <span className="ml-auto text-faint">Dashed lines: project start / target</span>}
    </div>
  );
}

interface TaskTimelineProps {
  tasks: Task[];
  onOpen: (task: Task) => void;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  markers?: TimelineMarker[];
  showProject?: boolean;
}

/**
 * Gantt-style timeline. Each task is a bar from the day it was created to its
 * due date (or completion date once done). Overdue open tasks turn red, and the
 * project's own dates stretch the axis so slack and overruns are visible.
 */
export function TaskTimeline({ tasks, onOpen, rangeStart, rangeEnd, markers = NO_MARKERS, showProject = false }: TaskTimelineProps) {
  const today = startOfDay(new Date());
  const timeline = useMemo(() => buildTimeline({ tasks, markers, rangeStart, rangeEnd, today }), [tasks, markers, rangeStart, rangeEnd, today]);

  if (tasks.length === 0) {
    return <Card className="p-8 text-center text-sm text-muted">Add tasks with due dates and they will appear here as a timeline.</Card>;
  }
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <Axis timeline={timeline} />
          <ul className="relative">
            <Guides timeline={timeline} today={today} rangeStart={rangeStart} rangeEnd={rangeEnd} />
            {timeline.rows.map((row) => <Row key={row.task.id} row={row} timeline={timeline} showProject={showProject} onOpen={() => onOpen(row.task)} />)}
            <MarkerRow markers={markers} timeline={timeline} />
          </ul>
        </div>
      </div>
      <Legend hasRange={Boolean(rangeStart)} />
    </Card>
  );
}
