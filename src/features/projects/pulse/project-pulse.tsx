import { Activity, Gauge, Hourglass, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { QueryState } from "@/components/shared/query-state";
import { Card, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { useApi } from "@/hooks/use-api";
import type { Pulse } from "@/lib/types";
import { EffortBars } from "./effort-bars";
import { FlowChart } from "./flow-chart";
import { PulseSummary } from "./pulse-summary";
import { ScheduleBar } from "./schedule-bar";
import { StatTrio } from "./stat-tile";
import { StatusStack } from "./status-stack";

function PulseSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-44 w-full rounded-[var(--radius-card)]" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-60 rounded-[var(--radius-card)]" />
        <Skeleton className="h-60 rounded-[var(--radius-card)]" />
      </div>
    </div>
  );
}

function ChartCard({ title, icon, className = "px-5 pb-5", children }: { title: string; icon: ReactNode; className?: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} icon={icon} />
      <div className={className}>{children}</div>
    </Card>
  );
}

/** How the project is doing: health, schedule, effort, weekly flow and task breakdown. */
export function ProjectPulse({ query }: { query: ReturnType<typeof useApi<Pulse>> }) {
  return (
    <QueryState query={query} errorTitle="Pulse didn't load" skeleton={<PulseSkeleton />} framed>
      {(pulse) => (
        <div className="space-y-5">
          <PulseSummary pulse={pulse} />
          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard title="Schedule" icon={<Gauge />} className="px-5 pt-3 pb-5">
              <ScheduleBar schedule={pulse.schedule} done={pulse.tasks.completion_pct} />
            </ChartCard>
            <ChartCard title="Effort: estimated vs actual" icon={<Hourglass />}><EffortBars effort={pulse.effort} /></ChartCard>
            <ChartCard title="Weekly flow" icon={<TrendingUp />}><FlowChart weeks={pulse.weeks} /></ChartCard>
            <ChartCard title="Task breakdown" icon={<Activity />} className="space-y-4 px-5 pb-5">
              <StatusStack tasks={pulse.tasks} />
              <StatTrio
                items={[
                  { label: "Overdue", value: pulse.tasks.overdue, tone: pulse.tasks.overdue ? "text-coral" : "text-ink" },
                  { label: "Due this week", value: pulse.tasks.due_this_week, tone: "text-ink" },
                  { label: "No estimate", value: pulse.tasks.unestimated, tone: pulse.tasks.unestimated ? "text-amber" : "text-ink" },
                ]}
              />
            </ChartCard>
          </div>
        </div>
      )}
    </QueryState>
  );
}
