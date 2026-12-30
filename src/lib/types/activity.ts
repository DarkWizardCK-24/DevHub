/** Mirrors backend `app/modules/activity/schemas.py`. */
import type { ProjectRef } from "./common";

export interface ActivityItem {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string | null;
  entity_label: string | null;
  project: ProjectRef | null;
  actor_name: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ActivityPage {
  items: ActivityItem[];
  next_before_id: number | null;
}
