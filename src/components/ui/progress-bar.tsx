import { cn } from "@/lib/utils";

/** A filled track; `value` is 0 to 100. Set the height with `className` and the fill with `barClassName`. */
export function ProgressBar({ value, className, barClassName }: { value: number; className?: string; barClassName?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-full bg-raised", className)}>
      <div className={cn("h-full rounded-full", barClassName)} style={{ width: `${value}%` }} />
    </div>
  );
}
