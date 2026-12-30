/** Mirrors backend `app/modules/builds/schemas.py`. */
import type { ProjectRef } from "./common";
import type { StoredFile } from "./files";

export type Platform = "android" | "ios" | "web" | "windows" | "macos" | "linux" | "other";

export type BuildStatus = "building" | "successful" | "failed" | "cancelled";

export interface Build {
  id: string;
  owner_id: string;
  project_id: string;
  project: ProjectRef;
  platform: Platform;
  version: string;
  build_number: number | null;
  branch: string | null;
  commit_sha: string | null;
  status: BuildStatus;
  artifact: StoredFile | null;
  release_notes: string | null;
  started_at: string;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
}
