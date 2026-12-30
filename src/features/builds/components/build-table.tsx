import type { ReactNode } from "react";
import { PLATFORM } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import type { Build } from "@/lib/types";
import { BuildNumber, BuildStatusBadge, shortSha } from "./build-parts";

/** The compact layout: one line per build. */
export function BuildTable({ builds, showProject, renderMenu }: { builds: Build[]; showProject: boolean; renderMenu: (build: Build) => ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-[11px] tracking-wide text-faint uppercase">
            <th className="px-4 py-2.5 font-medium">Version</th>
            <th className="px-3 py-2.5 font-medium">Platform</th>
            <th className="px-3 py-2.5 font-medium">Status</th>
            <th className="px-3 py-2.5 font-medium">Date</th>
            <th className="px-3 py-2.5 font-medium">Commit</th>
            <th className="w-10 px-3 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">
          {builds.map((build) => (
            <tr key={build.id} className="transition-colors hover:bg-surface-2/60">
              <td className="px-4 py-2 font-mono font-medium text-ink">
                v{build.version}<BuildNumber build={build} />
                {showProject && <span className="ml-2 font-sans text-xs font-normal text-faint">{build.project.name}</span>}
              </td>
              <td className="px-3 py-2 text-muted">{PLATFORM[build.platform]}</td>
              <td className="px-3 py-2"><BuildStatusBadge build={build} /></td>
              <td className="px-3 py-2 text-xs whitespace-nowrap text-muted">{timeAgo(build.created_at)}</td>
              <td className="px-3 py-2 font-mono text-xs text-muted">{build.commit_sha ? shortSha(build.commit_sha) : "–"}</td>
              <td className="px-3 py-2 text-right">{renderMenu(build)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
