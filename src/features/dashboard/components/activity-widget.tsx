import { History } from "lucide-react";
import { TimelineIllustration } from "@/components/illustrations";
import { ActivityEntry } from "@/features/activity/components/activity-entry";
import type { ActivityItem } from "@/lib/types";
import { WidgetCard } from "./widget-card";

export function ActivityWidget({ entries }: { entries?: ActivityItem[] }) {
  return (
    <WidgetCard
      title="Recent activity"
      icon={<History />}
      href="/activity"
      items={entries}
      empty={{ illustration: <TimelineIllustration />, title: "A quiet timeline", description: "Creating projects, finishing tasks and logging builds adds entries here." }}
    >
      {(items) => <ol className="divide-y divide-line/60 px-4 pb-2">{items.map((item) => <ActivityEntry key={item.id} item={item} />)}</ol>}
    </WidgetCard>
  );
}
