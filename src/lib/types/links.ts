/** Mirrors backend `app/modules/links/schemas.py`. */
import type { ProjectRef } from "./common";

export type LinkType =
  | "github" | "supabase" | "firebase" | "vercel" | "figma" | "documentation" | "api" | "demo" | "production" | "staging" | "other";

export interface LinkItem {
  id: string;
  owner_id: string;
  project_id: string | null;
  project: ProjectRef | null;
  name: string;
  url: string;
  type: LinkType;
  description: string | null;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}
