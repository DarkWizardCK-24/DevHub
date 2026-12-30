/** Mirrors backend `app/modules/notes/schemas.py`. */
import type { ProjectRef } from "./common";

export interface NoteSummary {
  id: string;
  owner_id: string;
  project_id: string | null;
  project: ProjectRef | null;
  title: string;
  folder: string | null;
  is_pinned: boolean;
  excerpt: string;
  created_at: string;
  updated_at: string;
}

export interface Note extends NoteSummary {
  content: string;
}
