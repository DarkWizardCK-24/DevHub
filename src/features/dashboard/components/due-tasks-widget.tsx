import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { BoardIllustration } from "@/components/illustrations";
import { ProjectBadge } from "@/components/shared/project-badge";
import { MetaBadge } from "@/components/ui/badge";
import { DueBadge, TaskCheckbox } from "@/features/tasks/components/task-row";
import { PRIORITY } from "@/lib/constants";
import type { Task } from "@/lib/types";
import { WidgetCard } from "./widget-card";

export function DueTasksWidget({ tasks, onComplete }: { tasks?: Task[]; onComplete: (task: Task) => void }) {
  return (
    <WidgetCard
      title="Due soon"
      icon={<CalendarClock />}
      href="/tasks"
      items={tasks}
      empty={{ illustration: <BoardIllustration />, title: "Nothing due", description: "Tasks due in the next 7 days, and anything overdue, show up here." }}
    >
      {(items) => (
        <ul className="divide-y divide-line/60 px-2 pb-2">
          {items.map((task) => (
            <li key={task.id} className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-surface-2/60">
              <TaskCheckbox task={task} onToggle={() => onComplete(task)} />
              <Link href={`/tasks?task=${task.id}`} className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-ink transition-colors hover:text-accent">{task.title}</p>
                <div className="mt-0.5"><ProjectBadge project={task.project} asLink={false} /></div>
              </Link>
              {task.priority !== "medium" && <MetaBadge meta={PRIORITY[task.priority]} />}
              {task.due_date && <DueBadge date={task.due_date} />}
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}
