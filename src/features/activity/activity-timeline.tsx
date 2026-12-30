"use client";

import { TimelineIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { useCursorPages } from "@/hooks/use-cursor-pages";
import { istDayLabel } from "@/lib/format";
import type { ActivityItem, ActivityPage } from "@/lib/types";
import { ActivityEntry } from "./components/activity-entry";

/** Groups entries (already newest first) by calendar day. */
function groupByDay(items: ActivityItem[]) {
  const groups: { label: string; items: ActivityItem[] }[] = [];
  for (const item of items) {
    const label = istDayLabel(item.created_at);
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}

/** Activity page, also embedded in a project's Activity tab (pass `projectId`). */
export function ActivityTimeline({ projectId }: { projectId?: string }) {
  const embedded = Boolean(projectId);
  const feed = useCursorPages<ActivityPage>("/activity", { project_id: projectId, limit: 40 });

  return (
    <>
      {!embedded && <PageHeader title="Activity" description="A timeline of what changed across your workspace." />}
      <QueryState
        query={feed}
        errorTitle="Activity didn't load"
        skeleton={<Card><ListSkeleton rows={8} /></Card>}
        framed
        empty={feed.items.length === 0 && (
          <EmptyState illustration={<TimelineIllustration />} title="Nothing here yet" description="Creating projects, completing tasks and recording builds adds entries to this timeline." />
        )}
      >
        {() => (
          <div className="space-y-5">
            {groupByDay(feed.items).map((group) => (
              <section key={group.label}>
                <h2 className="mb-2 px-1 font-sans text-sm font-semibold tracking-normal text-muted">{group.label}</h2>
                <Card className="px-4">
                  <ol className="divide-y divide-line">
                    {group.items.map((item) => <ActivityEntry key={item.id} item={item} showProject={!embedded} />)}
                  </ol>
                </Card>
              </section>
            ))}
            {feed.hasMore && (
              <div className="flex justify-center">
                <Button variant="secondary" loading={feed.loadingMore} onClick={feed.loadMore}>Load older activity</Button>
              </div>
            )}
          </div>
        )}
      </QueryState>
    </>
  );
}
