import { Card, CardHeader } from "@/components/ui/card";
import { ActivityEntry } from "@/features/activity/components/activity-entry";
import { useApi } from "@/hooks/use-api";
import type { ActivityPage } from "@/lib/types";
import { TabLink, type OpenTab } from "./tab-link";

export function RecentActivityCard({ projectId, onTab }: { projectId: string; onTab: OpenTab }) {
  const { data } = useApi<ActivityPage>("/activity", { project_id: projectId, limit: 8 });
  const items = data?.items ?? [];
  return (
    <Card>
      <CardHeader title="Recent activity" action={<TabLink tab="activity" onTab={onTab}>View all</TabLink>} />
      {items.length === 0 ? (
        <p className="px-5 pt-4 pb-7 text-sm text-muted">No activity yet.</p>
      ) : (
        <ol className="divide-y divide-line px-5 pb-3">
          {items.map((item) => <ActivityEntry key={item.id} item={item} showProject={false} />)}
        </ol>
      )}
    </Card>
  );
}
