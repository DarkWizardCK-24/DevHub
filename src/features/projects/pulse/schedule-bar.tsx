import { ProgressBar } from "@/components/ui/progress-bar";
import { formatDate } from "@/lib/format";
import type { Pulse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { StatTrio } from "./stat-tile";

const LONG_DATE = { month: "short", day: "numeric", year: "numeric" } as const;
/** How far progress may trail the calendar, in points, before it counts as behind. */
const TOLERANCE = 10;

/** Planned window with a "today" marker, and delivery progress beneath it. */
export function ScheduleBar({ schedule, done }: { schedule: Pulse["schedule"]; done: number }) {
  if (!schedule.target_date) {
    return <p className="text-sm text-muted">Set a start and target date on the project to see the schedule here.</p>;
  }
  const elapsed = schedule.elapsed_pct ?? 0;
  const behind = elapsed - done > TOLERANCE;
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{formatDate(schedule.start_date, LONG_DATE) || "No start"}</span>
        <span>{formatDate(schedule.target_date, LONG_DATE)}</span>
      </div>

      <div className="relative mt-3">
        <ProgressBar value={elapsed} className="h-3" barClassName="bg-gradient-to-r from-line-strong to-faint/50 transition-all duration-700" />
        <span className="absolute -top-1.5 h-6 w-0.5 rounded bg-ink" style={{ left: `calc(${elapsed}% - 1px)` }} aria-hidden />
        <span className="absolute top-5 -translate-x-1/2 text-[10px] font-medium text-ink" style={{ left: `${Math.min(Math.max(elapsed, 5), 95)}%` }}>
          Today
        </span>
      </div>

      <div className="mt-9 flex items-center justify-between text-xs">
        <span className="text-muted">Delivered</span>
        <span className={cn("font-medium tabular-nums", behind ? "text-amber" : "text-mint")}>
          {done}% done vs {elapsed}% of time used
        </span>
      </div>
      <ProgressBar value={done} className="mt-1.5 h-3" barClassName={cn("transition-all duration-700", behind ? "bg-amber" : "bg-accent-grad")} />

      <StatTrio
        className="mt-6"
        items={[
          { label: "Days elapsed", value: schedule.elapsed_days ?? "n/a" },
          { label: "Days left", value: schedule.days_left ?? "n/a" },
          { label: "Planned", value: schedule.total_days ? `${schedule.total_days}d` : "n/a" },
        ]}
      />
    </div>
  );
}
