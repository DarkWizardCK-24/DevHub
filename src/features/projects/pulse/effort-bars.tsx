import { ProgressBar } from "@/components/ui/progress-bar";
import type { Pulse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { hoursLabel } from "../health";

type Effort = Pulse["effort"];

function ForecastNote({ effort: { variance_minutes: variance, accuracy_ratio: ratio } }: { effort: Effort }) {
  const forecast = variance === 0 ? "Forecast matches the estimate" : `Forecast is ${hoursLabel(Math.abs(variance))} ${variance > 0 ? "over" : "under"} the estimate`;
  return (
    <p className={cn("rounded-xl px-3 py-2 text-xs", variance > 0 ? "bg-amber-soft text-amber" : "bg-mint-soft text-mint")}>
      {forecast}{ratio ? ` · finished tasks took ${ratio}× their estimates.` : "."}
    </p>
  );
}

/** Estimated vs logged vs remaining vs forecast, on one shared scale. */
export function EffortBars({ effort }: { effort: Effort }) {
  const { estimated_minutes, actual_minutes, remaining_minutes, forecast_minutes, variance_minutes } = effort;
  const max = Math.max(estimated_minutes, actual_minutes, forecast_minutes, 1);
  const rows = [
    { label: "Estimated", minutes: estimated_minutes, bar: "bg-sky", note: "planned across all tasks" },
    { label: "Actual so far", minutes: actual_minutes, bar: "bg-accent-grad", note: "time logged on tasks" },
    { label: "Remaining", minutes: remaining_minutes, bar: "bg-iris", note: "estimate left on open tasks" },
    { label: "Forecast total", minutes: forecast_minutes, bar: variance_minutes > 0 ? "bg-amber" : "bg-mint", note: "actual + adjusted remaining" },
  ];
  return (
    <div className="space-y-3.5">
      {rows.map(({ label, minutes, bar, note }) => (
        <div key={label}>
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-medium text-ink">{label}</span>
            <span className="tabular-nums text-muted">{hoursLabel(minutes)}</span>
          </div>
          <ProgressBar value={(minutes / max) * 100} className="mt-1.5 h-2.5" barClassName={cn("transition-all duration-700", bar)} />
          <p className="mt-1 text-[11px] text-faint">{note}</p>
        </div>
      ))}
      {estimated_minutes > 0 && <ForecastNote effort={effort} />}
    </div>
  );
}
