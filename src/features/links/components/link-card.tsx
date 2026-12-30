import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { PinnedIcon } from "@/components/ui/pinned-icon";
import { LINK_TYPE } from "@/lib/constants";
import type { LinkItem } from "@/lib/types";
import { hostOf } from "../link-types";
import { LinkIcon } from "./link-icon";

/** One link in the grid layout. */
export function LinkCard({ link, showProject, actions }: { link: LinkItem; showProject: boolean; actions: ReactNode }) {
  return (
    <Card className="group flex items-start gap-3 border-line/80 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm">
      <LinkIcon type={link.type} />
      <a href={link.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {link.is_pinned && <PinnedIcon />}
          <p className="truncate font-sans text-sm font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">{link.name}</p>
          <ExternalLink className="size-3 shrink-0 text-faint" />
        </div>
        <p className="truncate font-mono text-[11px] text-faint">{hostOf(link.url)}</p>
        {link.description && <p className="mt-1 line-clamp-2 text-xs text-muted">{link.description}</p>}
        <div className="mt-2 flex items-center gap-2">
          <Chip>{LINK_TYPE[link.type]}</Chip>
          {showProject && <ProjectBadge project={link.project} asLink={false} />}
        </div>
      </a>
      <div className="flex flex-col items-center">{actions}</div>
    </Card>
  );
}
