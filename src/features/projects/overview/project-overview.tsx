"use client";

import { TaskTimeline } from "@/features/tasks/components/task-timeline";
import type { TimelineMarker } from "@/features/tasks/timeline-model";
import { useApi } from "@/hooks/use-api";
import type { BuildStatus, Page, ProjectDetail, Pulse, Task } from "@/lib/types";
import { ProjectPulse } from "../pulse/project-pulse";
import { RecentActivityCard } from "./recent-activity-card";
import { SectionTiles } from "./section-tiles";
import { TabLink, type OpenTab } from "./tab-link";
import { CompletionChart, PriorityChart } from "./task-charts";
import { TeamCard } from "./team-card";

const MARKER_TONE: Record<BuildStatus, TimelineMarker["tone"]> = { successful: "mint", failed: "coral", building: "accent", cancelled: "accent" };

const toMarker = ({ at, version, platform, status }: Pulse["builds"][number]): TimelineMarker => ({
  date: at,
  label: `v${version} (${platform}): ${status}`,
  tone: MARKER_TONE[status],
});

export function ProjectOverview({ project, onTab }: { project: ProjectDetail; onTab: OpenTab }) {
  const { data: taskPage } = useApi<Page<Task>>("/tasks", { project_id: project.id, limit: 500 });
  const pulse = useApi<Pulse>(`/projects/${project.id}/pulse`);
  const tasks = taskPage?.items ?? [];

  return (
    <div className="space-y-5">
      <ProjectPulse query={pulse} />

      <section aria-label="Task timeline">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-medium tracking-[-0.02em]">Timeline</h2>
          <TabLink tab="tasks" onTab={onTab}>Manage tasks</TabLink>
        </div>
        <TaskTimeline tasks={tasks} onOpen={() => onTab("tasks")} rangeStart={project.start_date} rangeEnd={project.target_date} markers={pulse.data?.builds.map(toMarker)} />
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <CompletionChart project={project} tasks={tasks} onTab={onTab} />
        <PriorityChart tasks={tasks} />
        <TeamCard projectId={project.id} onTab={onTab} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <SectionTiles counts={project.counts} onTab={onTab} />
        <RecentActivityCard projectId={project.id} onTab={onTab} />
      </div>
    </div>
  );
}
