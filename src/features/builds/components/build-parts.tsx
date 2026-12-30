import { GitBranch } from "lucide-react";
import type { ReactNode } from "react";
import { MetaBadge } from "@/components/ui/badge";
import { BUILD_STATUS } from "@/lib/constants";
import type { Build } from "@/lib/types";
import { ArtifactCell } from "./artifact-cell";

/** What the grid, list and table layouts each receive for one build. */
export interface BuildItemProps {
  build: Build;
  showProject: boolean;
  menu: ReactNode;
  onShowNotes: () => void;
}

export const shortSha = (sha: string) => sha.slice(0, 7);

export const BuildStatusBadge = ({ build }: { build: Build }) => <MetaBadge meta={BUILD_STATUS[build.status]} dot />;

export function BuildNumber({ build, className = "text-xs text-muted" }: { build: Build; className?: string }) {
  if (build.build_number === null) return null;
  return <span className={className}> ({build.build_number})</span>;
}

export function BranchName({ branch }: { branch: string | null }) {
  if (!branch) return null;
  return <span className="flex items-center gap-1"><GitBranch className="size-3" />{branch}</span>;
}

/** Artifact and release notes, the two things you open from a build. */
export function BuildLinks({ build, onShowNotes }: { build: Build; onShowNotes: () => void }) {
  return (
    <>
      <ArtifactCell build={build} />
      {build.release_notes && <button type="button" onClick={onShowNotes} className="text-xs text-muted hover:text-ink">Release notes</button>}
    </>
  );
}
