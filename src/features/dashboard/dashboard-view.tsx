"use client";

import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { runMutation } from "@/hooks/run-mutation";
import { useApi } from "@/hooks/use-api";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import type { DashboardData, Task } from "@/lib/types";
import { ActivityWidget } from "./components/activity-widget";
import { BuildsWidget } from "./components/builds-widget";
import { DashboardHero } from "./components/dashboard-hero";
import { DueTasksWidget } from "./components/due-tasks-widget";
import { ProjectsWidget } from "./components/projects-widget";
import { QuickToolsWidget } from "./components/quick-tools-widget";

/** Finished tasks aren't listed here, so ticking one always completes it. */
const complete = (task: Task) =>
  runMutation(() => api.patch(`/tasks/${task.id}`, { status: "done" }), {
    success: "Task completed",
    failure: "Task not updated",
    affects: AFFECTED_BY.task,
  });

export function DashboardView({ name }: { name: string }) {
  const { data, error, mutate } = useApi<DashboardData>("/dashboard");

  return (
    <div className="space-y-5 md:space-y-6">
      <DashboardHero name={name} data={data} />
      {error && !data ? (
        <Card>
          <ErrorState title="Dashboard data didn't load" message={error.message} onRetry={() => mutate()} />
        </Card>
      ) : (
        <div className="grid gap-5 md:gap-6 lg:grid-cols-5">
          <div className="space-y-5 md:space-y-6 lg:col-span-3">
            <DueTasksWidget tasks={data?.due_tasks} onComplete={complete} />
            <ProjectsWidget projects={data?.projects} />
          </div>
          <div className="space-y-5 md:space-y-6 lg:col-span-2">
            <QuickToolsWidget />
            <BuildsWidget builds={data?.builds} />
            <ActivityWidget entries={data?.activity} />
          </div>
        </div>
      )}
    </div>
  );
}
