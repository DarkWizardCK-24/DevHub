import { Package } from "lucide-react";
import { RocketIllustration } from "@/components/illustrations";
import { MetaBadge } from "@/components/ui/badge";
import { BUILD_STATUS, PLATFORM } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import type { Build } from "@/lib/types";
import { WidgetCard } from "./widget-card";

export function BuildsWidget({ builds }: { builds?: Build[] }) {
  return (
    <WidgetCard
      title="Latest builds"
      icon={<Package />}
      href="/builds"
      items={builds}
      empty={{ illustration: <RocketIllustration />, title: "No builds recorded", description: "Log a build to track versions, commits and release notes." }}
    >
      {(items) => (
        <ul className="divide-y divide-line/60 px-4 pb-2">
          {items.map((build) => (
            <li key={build.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-ink">{build.project.name}</p>
                <p className="font-mono text-xs text-faint">
                  {PLATFORM[build.platform]} v{build.version}
                  {build.build_number !== null && ` (${build.build_number})`} · {timeAgo(build.created_at)}
                </p>
              </div>
              <MetaBadge meta={BUILD_STATUS[build.status]} dot />
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}
