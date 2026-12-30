import { Activity, CalendarClock, Flag, Timer, TrendingUp } from "lucide-react";
import { MetaBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { formatDate } from "@/lib/format";
import type { Pulse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { HEALTH, hoursLabel } from "../health";
import { Kpi } from "./stat-tile";

function TimeLeft({ pulse: { schedule, tasks } }: { pulse: Pulse }) {
  const { days_left: days, total_days: total } = schedule;
  const over = days !== null && days < 0;
  return (
    <Kpi
      icon={<CalendarClock />}
      label="Time left"
      value={days === null ? "n/a" : over ? `${-days}d over` : `${days}d`}
      tone={over && tasks.open > 0 ? "text-coral" : undefined}
      hint={total ? `of ${total} days planned` : "no target date"}
    />
  );
}

function ProjectedFinish({ pulse: { schedule, tasks, velocity } }: { pulse: Pulse }) {
  const { projected_finish: finish } = velocity;
  const allDone = tasks.open === 0 && tasks.total > 0;
  const late = finish !== null && schedule.target_date !== null && finish > schedule.target_date;
  return (
    <Kpi
      icon={<Flag />}
      label="Projected finish"
      value={formatDate(finish) || (allDone ? "Done" : "n/a")}
      tone={late ? "text-amber" : undefined}
      hint={schedule.target_date ? `target ${formatDate(schedule.target_date)}` : "at the current pace"}
    />
  );
}

/** Health verdict with its reasons, and the four headline numbers. */
export function PulseSummary({ pulse }: { pulse: Pulse }) {
  const health = HEALTH[pulse.health];
  const { tasks, effort, velocity } = pulse;
  return (
    <Card className="relative overflow-hidden p-5 md:p-6">
      <div aria-hidden className={cn("absolute inset-x-0 top-0 h-1", health.bar)} />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="flex items-center gap-5 lg:w-80">
          <ProgressRing value={tasks.completion_pct} size={92} stroke={7} />
          <div>
            <p className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-faint uppercase">
              <Activity className="size-3.5" /> Project pulse
            </p>
            <MetaBadge meta={health} dot className="mt-2" />
            <p className="mt-2 text-xs text-muted">{tasks.done} of {tasks.total} tasks done</p>
          </div>
        </div>
        <ul className="min-w-0 flex-1 space-y-1.5 text-sm">
          {pulse.health_reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 text-muted">
              <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", health.bar)} />
              {reason}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TimeLeft pulse={pulse} />
        <Kpi
          icon={<Timer />}
          label="Effort (est. → actual)"
          value={`${hoursLabel(effort.estimated_minutes)} → ${hoursLabel(effort.actual_minutes)}`}
          hint={`${hoursLabel(effort.remaining_minutes)} remaining on open tasks`}
        />
        <Kpi icon={<TrendingUp />} label="Velocity" value={`${velocity.per_week}/wk`} hint={`${velocity.done_last_14d} done in the last 14 days`} />
        <ProjectedFinish pulse={pulse} />
      </div>
    </Card>
  );
}
