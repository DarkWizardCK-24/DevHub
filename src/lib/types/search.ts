/** Mirrors backend `app/modules/search/schemas.py`. */

export type SearchEntity = "project" | "task" | "note" | "snippet" | "file" | "link" | "build";

export interface SearchResult {
  type: SearchEntity;
  id: string;
  title: string;
  subtitle: string | null;
  project_id: string | null;
  project_name: string | null;
  project_color: string | null;
  rank: number;
}
