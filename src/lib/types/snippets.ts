/** Mirrors backend `app/modules/snippets/schemas.py`. */
import type { ProjectRef } from "./common";
import type { Tag } from "./tags";

export type Language = "python" | "dart" | "typescript" | "javascript" | "sql" | "bash" | "json" | "yaml";

export interface Snippet {
  id: string;
  owner_id: string;
  project_id: string | null;
  project: ProjectRef | null;
  title: string;
  description: string | null;
  language: Language;
  code: string;
  is_favorite: boolean;
  tags: Tag[];
  created_at: string;
  updated_at: string;
}
