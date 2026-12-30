import { CheckSquare, FileText, FolderOpen, History, KeyRound, LayoutDashboard, Link2, Package, Users, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ProjectDetail } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PROJECT_TABS, type ProjectTab } from "../project-tabs";

type Counts = ProjectDetail["counts"];

export const TAB_META: Record<ProjectTab, { label: string; icon: LucideIcon; count?: keyof Counts }> = {
  overview: { label: "Overview", icon: LayoutDashboard },
  team: { label: "Team", icon: Users, count: "members" },
  tasks: { label: "Tasks", icon: CheckSquare, count: "open_tasks" },
  notes: { label: "Notes", icon: FileText, count: "notes" },
  files: { label: "Files", icon: FolderOpen, count: "files" },
  links: { label: "Links", icon: Link2, count: "links" },
  vault: { label: "Vaults", icon: KeyRound, count: "credentials" },
  builds: { label: "Builds", icon: Package, count: "builds" },
  activity: { label: "Activity", icon: History },
};

export function ProjectTabBar({ value, onChange, counts }: { value: ProjectTab; onChange: (tab: ProjectTab) => void; counts: Counts }) {
  return (
    <nav role="tablist" aria-label="Project sections" className="-mx-4 mb-6 flex gap-1 overflow-x-auto border-b border-line px-4 scrollbar-none md:mx-0 md:px-0">
      {PROJECT_TABS.map((tab) => {
        const { label, icon: Icon, count: countKey } = TAB_META[tab];
        const active = tab === value;
        const count = countKey ? counts[countKey] : 0;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab)}
            className={cn("relative flex shrink-0 items-center gap-1.5 px-3.5 pt-1 pb-3 text-sm font-normal transition-colors", active ? "text-accent" : "text-muted hover:text-ink")}
          >
            <Icon className="size-4" />
            {label}
            {count > 0 && <span className={cn("rounded-full px-1.5 text-[10px] tabular-nums", active ? "bg-accent-soft text-accent" : "bg-raised text-faint")}>{count}</span>}
            {active && <motion.span layoutId="project-tab" className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-accent-grad" />}
          </button>
        );
      })}
    </nav>
  );
}
