import type { LinkType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LINK_ICON } from "../link-types";

const TONE: Partial<Record<LinkType, string>> = {
  production: "bg-coral-soft text-coral",
  staging: "bg-iris-soft text-iris",
};

export function LinkIcon({ type, small = false }: { type: LinkType; small?: boolean }) {
  const Icon = LINK_ICON[type];
  return (
    <span className={cn("grid shrink-0 place-items-center", small ? "size-6 rounded-lg" : "size-9 rounded-xl", TONE[type] ?? "bg-raised text-ink")}>
      <Icon className={small ? "size-3.5" : "size-4.5"} />
    </span>
  );
}
