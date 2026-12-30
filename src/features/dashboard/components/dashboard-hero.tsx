"use client";

import { CheckSquare, FileText, FolderKanban, Package, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useHydrated } from "@/hooks/use-hydrated";
import type { DashboardData } from "@/lib/types";
import { cn, greeting } from "@/lib/utils";
import { CommitRail } from "./commit-rail";

const RAIL_DAYS = 14;
const EMPTY_RAIL: number[] = Array(RAIL_DAYS).fill(0);

const STATS: { key: keyof DashboardData["stats"]; label: string; href: string; icon: LucideIcon; tone: string }[] = [
  { key: "open_tasks", label: "Open tasks", href: "/tasks", icon: CheckSquare, tone: "bg-accent-soft text-accent border-accent/20" },
  { key: "active_projects", label: "Active projects", href: "/projects", icon: FolderKanban, tone: "bg-iris-soft text-iris border-iris/20" },
  { key: "builds_this_week", label: "Builds this week", href: "/builds", icon: Package, tone: "bg-mint-soft text-mint border-mint/20" },
  { key: "notes", label: "Documentation", href: "/notes", icon: FileText, tone: "bg-sky-soft text-sky border-sky/20" },
];

function StatLink({ stat: { label, href, icon: Icon, tone }, value }: { stat: (typeof STATS)[number]; value?: number }) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-1 rounded-2xl border border-line/60 bg-surface-2/60 p-3.5 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2 hover:shadow-card"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-muted">{label}</span>
        <span className={cn("grid size-5.5 place-items-center rounded-md border text-[11px]", tone)}><Icon className="size-3" /></span>
      </div>
      <span className="font-sans text-2xl font-medium tracking-[-0.04em] text-ink tabular-nums">{value ?? "–"}</span>
    </Link>
  );
}

function ActivityPanel({ counts }: { counts: number[] }) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  return (
    <div className="rounded-2xl border border-line/60 bg-surface-2/50 p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-tight text-ink">{RAIL_DAYS}-Day Activity</span>
        <span className="rounded-md border border-accent/20 bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
          {total} {total === 1 ? "action" : "actions"}
        </span>
      </div>
      <CommitRail counts={counts} />
    </div>
  );
}

export function DashboardHero({ name, data }: { name: string; data?: DashboardData }) {
  const now = useHydrated() ? new Date() : null; // the server doesn't know the viewer's clock

  return (
    <Card className="relative overflow-hidden p-5 md:p-6">
      {/* Faint grid background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.25] [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black_70%,transparent_100%)]"
      />
      <div className="relative grid gap-6 lg:grid-cols-[1fr_minmax(280px,360px)] lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2/80 px-2.5 py-0.5 text-[11px] font-medium text-muted">
              <span className="size-1.5 rounded-full bg-mint" />
              {now ? now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) : "Today"}
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.04em] text-ink md:text-4xl">
            {now ? greeting(now) : "Welcome back"}, <span className="font-normal text-gradient">{name}</span>.
          </h1>
          <p className="mt-2 text-sm font-medium text-muted">Here is your developer overview and activity pulse across active projects.</p>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {STATS.map((stat) => <StatLink key={stat.key} stat={stat} value={data?.stats[stat.key]} />)}
          </div>
        </div>
        <ActivityPanel counts={data?.activity_rail ?? EMPTY_RAIL} />
      </div>
    </Card>
  );
}
