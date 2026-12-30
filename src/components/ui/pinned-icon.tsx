import { Pin } from "lucide-react";
import { cn } from "@/lib/utils";

/** Marks a pinned item; size it with `className`. */
export function PinnedIcon({ className = "size-3" }: { className?: string }) {
  return <Pin className={cn("shrink-0 fill-accent text-accent", className)} aria-label="Pinned" />;
}
