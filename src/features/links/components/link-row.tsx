import type { ReactNode } from "react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { Chip } from "@/components/ui/chip";
import { PinnedIcon } from "@/components/ui/pinned-icon";
import { LINK_TYPE } from "@/lib/constants";
import type { LinkItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { hostOf } from "../link-types";
import { LinkIcon } from "./link-icon";

/** One link in the list layout; `compact` keeps it to a single line. */
export function LinkRow({ link, compact, showProject, actions }: { link: LinkItem; compact: boolean; showProject: boolean; actions: ReactNode }) {
  const type = LINK_TYPE[link.type];
  const host = hostOf(link.url);
  return (
    <li className={cn("group flex items-center gap-3 px-4", compact ? "py-1.5" : "py-3")}>
      <LinkIcon type={link.type} small={compact} />
      <a href={link.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {link.is_pinned && <PinnedIcon />}
          <p className="truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">{link.name}</p>
          {!compact && <Chip className="shrink-0">{type}</Chip>}
        </div>
        {!compact && (
          <p className="truncate text-xs text-faint">
            <span className="font-mono">{host}</span>
            {link.description && <span className="text-muted"> · {link.description}</span>}
          </p>
        )}
      </a>
      {compact && <span className="hidden w-28 shrink-0 truncate text-xs text-muted sm:block">{type}</span>}
      {compact && <span className="hidden w-44 shrink-0 truncate font-mono text-[11px] text-faint md:block">{host}</span>}
      {showProject && <span className="hidden w-36 shrink-0 truncate lg:block"><ProjectBadge project={link.project} asLink={false} /></span>}
      <div className="flex shrink-0 items-center">{actions}</div>
    </li>
  );
}
