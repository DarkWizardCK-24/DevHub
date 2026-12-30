import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Tiny neutral label for an item's type or folder. */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("rounded-md border border-line/60 bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-muted", className)}>{children}</span>;
}
