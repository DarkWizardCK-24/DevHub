import { CheckCircle2, XCircle } from "lucide-react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { PLATFORM } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import type { BuildStatus } from "@/lib/types";
import { BranchName, BuildLinks, BuildNumber, BuildStatusBadge, shortSha, type BuildItemProps } from "./build-parts";

/** One build in the list layout; a running build can be marked finished from here. */
export function BuildRow({ build, showProject, menu, onShowNotes, onStatus }: BuildItemProps & { onStatus: (status: BuildStatus) => void }) {
  return (
    <li className="px-4 py-3.5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-sans text-sm font-semibold tracking-tight text-ink">
              {PLATFORM[build.platform]} <span className="font-mono font-medium">v{build.version}</span>
              <BuildNumber build={build} className="font-mono text-xs text-muted" />
            </p>
            <BuildStatusBadge build={build} />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
            {showProject && <ProjectBadge project={build.project} />}
            <BranchName branch={build.branch} />
            {build.commit_sha && (
              <span className="flex items-center gap-0.5 font-mono">
                {shortSha(build.commit_sha)}
                <CopyButton text={build.commit_sha} label="Copy commit SHA" toastLabel="SHA copied" className="size-6" />
              </span>
            )}
            <span>{timeAgo(build.created_at)}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <BuildLinks build={build} onShowNotes={onShowNotes} />
          </div>
        </div>
        {build.status === "building" && (
          <div className="hidden gap-1 sm:flex">
            <Button size="sm" variant="secondary" onClick={() => onStatus("successful")}><CheckCircle2 className="size-3.5 text-mint" /> Success</Button>
            <Button size="sm" variant="secondary" onClick={() => onStatus("failed")}><XCircle className="size-3.5 text-coral" /> Failed</Button>
          </div>
        )}
        {menu}
      </div>
    </li>
  );
}
