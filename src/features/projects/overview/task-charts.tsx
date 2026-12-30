import { CalendarDays, CheckSquare } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { DonutChart } from "@/components/ui/donut-chart";
import { PRIORITY, TASK_STATUS, TASK_STATUS_ORDER } from "@/lib/constants";
import type { Priority, Project, Task, TaskStatus } from "@/lib/types";
import { completionPct } from "../health";
import { TabLink, type OpenTab } from "./tab-link";

const STATUS_COLOR: Record<TaskStatus, string> = {
  backlog: "var(--faint)",
  todo: "var(--sky)",
  in_progress: "var(--accent)",
  review: "var(--iris)",
  done: "var(--mint)",
};
const PRIORITY_COLOR: Record<Priority, string> = { urgent: "var(--coral)", high: "var(--amber)", medium: "var(--sky)", low: "var(--faint)" };
const PRIORITY_ORDER: Priority[] = ["urgent", "high", "medium", "low"];

export function CompletionChart({ project, tasks, onTab }: { project: Project; tasks: Task[]; onTab: OpenTab }) {
  const segments = TASK_STATUS_ORDER.map((status) => ({
    label: TASK_STATUS[status].label,
    value: tasks.filter((task) => task.status === status).length,
    color: STATUS_COLOR[status],
    href: `/projects/${project.id}?tab=tasks`,
  }));
  return (
    <Card>
      <CardHeader title="Task completion" icon={<CheckSquare />} action={<TabLink tab="tasks" onTab={onTab}>Open tasks</TabLink>} />
      <div className="px-5 pb-5">
        <DonutChart segments={segments} centerValue={`${completionPct(project)}%`} centerLabel="done" emptyLabel="No tasks" />
      </div>
    </Card>
  );
}

export function PriorityChart({ tasks }: { tasks: Task[] }) {
  const open = tasks.filter((task) => task.status !== "done");
  const segments = PRIORITY_ORDER.map((priority) => ({
    label: PRIORITY[priority].label,
    value: open.filter((task) => task.priority === priority).length,
    color: PRIORITY_COLOR[priority],
  }));
  return (
    <Card>
      <CardHeader title="Open work by priority" icon={<CalendarDays />} />
      <div className="px-5 pb-5">
        <DonutChart segments={segments} centerLabel="open" emptyLabel="All clear" />
      </div>
    </Card>
  );
}
