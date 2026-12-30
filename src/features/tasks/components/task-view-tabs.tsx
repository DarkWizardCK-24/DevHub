import { CalendarDays, Columns3, GanttChart, List, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export type TaskViewMode = "list" | "board" | "timeline" | "calendar";

const VIEWS: { value: TaskViewMode; label: string; icon: LucideIcon }[] = [
  { value: "list", label: "List", icon: List },
  { value: "board", label: "Board", icon: Columns3 },
  { value: "timeline", label: "Timeline", icon: GanttChart },
  { value: "calendar", label: "Calendar", icon: CalendarDays },
];

export function TaskViewTabs({ value, onChange }: { value: TaskViewMode; onChange: (view: TaskViewMode) => void }) {
  const highlightId = useId();
  return (
    <div role="tablist" aria-label="View" className="flex rounded-[var(--radius-control)] border border-line bg-surface-2 p-1">
      {VIEWS.map(({ value: view, label, icon: Icon }) => {
        const active = view === value;
        return (
          <button
            key={view}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(view)}
            className={cn("relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium md:flex-none", active ? "text-ink" : "text-muted")}
          >
            {active && <motion.span layoutId={highlightId} className="absolute inset-0 rounded-lg bg-surface shadow-card" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <Icon className="relative size-4" />
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
