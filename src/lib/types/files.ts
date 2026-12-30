/** Mirrors backend `app/modules/files/schemas.py`. */
import type { ProjectRef } from "./common";

export type FileCategory = "screenshot" | "pdf" | "markdown" | "code" | "design" | "documentation" | "build_artifact" | "other";

export interface StoredFile {
  id: string;
  owner_id: string;
  project_id: string | null;
  project: ProjectRef | null;
  name: string;
  mime_type: string;
  size_bytes: number;
  category: FileCategory;
  description: string | null;
  created_at: string;
  updated_at: string;
}
