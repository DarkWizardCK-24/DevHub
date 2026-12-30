import { ProjectBadge } from "@/components/shared/project-badge";
import { PLATFORM } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import { BranchName, BuildLinks, BuildNumber, BuildStatusBadge, shortSha, type BuildItemProps } from "./build-parts";

/** One build in the grid layout. */
export function BuildCard({ build, showProject, menu, onShowNotes }: BuildItemProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-line/70 bg-surface-2/40 p-4 transition-colors hover:border-line-strong">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-muted">{PLATFORM[build.platform]}</p>
          <p className="font-mono text-lg font-medium tracking-tight text-ink">
            v{build.version}<BuildNumber build={build} />
          </p>
        </div>
        {menu}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <BuildStatusBadge build={build} />
        <span className="text-xs text-faint">{timeAgo(build.created_at)}</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
        {showProject && <ProjectBadge project={build.project} />}
        <BranchName branch={build.branch} />
        {build.commit_sha && <span className="font-mono">{shortSha(build.commit_sha)}</span>}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-4 pt-3">
        <BuildLinks build={build} onShowNotes={onShowNotes} />
      </div>
    </div>
  );
}
