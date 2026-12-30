import { TASK_STATUS, TASK_STATUS_ORDER } from "@/lib/constants";
import type { Pulse, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_FILL: Record<TaskStatus, string> = {
  backlog: "bg-faint/60",
  todo: "bg-sky",
  in_progress: "bg-accent",
  review: "bg-iris",
  done: "bg-mint",
};

/** All tasks as one bar split by status, with the counts below. */
export function StatusStack({ tasks }: { tasks: Pulse["tasks"] }) {
  const rows = TASK_STATUS_ORDER.map((status) => ({ status, label: TASK_STATUS[status].label, count: tasks.by_status[status] ?? 0 }));
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-raised">
        {rows.filter((row) => row.count > 0).map(({ status, label, count }) => (
          <div key={status} className={cn("h-full transition-all duration-700", STATUS_FILL[status])} style={{ width: `${(count / tasks.total) * 100}%` }} title={`${label}: ${count}`} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-5">
        {rows.map(({ status, label, count }) => (
          <li key={status} className="flex items-center gap-1.5 text-muted">
            <span className={cn("size-2 rounded-full", STATUS_FILL[status])} />
            {label}
            <span className="ml-auto tabular-nums text-ink">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
