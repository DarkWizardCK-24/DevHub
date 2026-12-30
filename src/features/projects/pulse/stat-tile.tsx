import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Headline number with an icon, label and a line of context. */
export function Kpi({ icon, label, value, hint, tone = "text-ink" }: { icon: ReactNode; label: string; value: ReactNode; hint: ReactNode; tone?: string }) {
  return (
    <div className="rounded-2xl border border-line/60 bg-surface-2/50 p-4">
      <div className="flex items-center gap-2 text-xs text-muted [&>svg]:size-3.5">
        {icon}
        {label}
      </div>
      <p className={cn("mt-2 text-2xl leading-none font-medium tracking-[-0.04em] tabular-nums", tone)}>{value}</p>
      <p className="mt-1.5 text-[11px] text-faint">{hint}</p>
    </div>
  );
}

/** Three small centered numbers in a row. */
export function StatTrio({ items, className }: { items: { label: string; value: ReactNode; tone?: string }[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-3 gap-3 text-center", className)}>
      {items.map((item) => (
        <div key={item.label} className="rounded-xl bg-surface-2/60 py-2.5">
          <p className={cn("text-xl font-medium tabular-nums", item.tone)}>{item.value}</p>
          <p className="text-[11px] text-faint">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
