/** Mirrors backend `app/modules/admin/schemas.py`. */
import type { ProjectStatus } from "./projects";

export interface AuditEntry {
  id: number;
  created_at: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  entity_label: string | null;
  actor: { id: string; email: string; name: string | null } | null;
  project_name: string | null;
  ip: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown>;
}

export interface AuditPage {
  items: AuditEntry[];
  next_before_id: number | null;
  total_24h: number;
}

export interface AdminProject {
  id: string;
  name: string;
  status: ProjectStatus;
  color: string;
  owner_email: string | null;
  owner_name: string | null;
  created_at: string;
  updated_at: string;
  tasks: number;
  notes: number;
  files: number;
  links: number;
  credentials: number;
  builds: number;
  members: number;
}

export interface SystemStats {
  users: number;
  active_users: number;
  admins: number;
  new_users_7d: number;
  projects: number;
  tasks: number;
  files: number;
  storage_bytes: number;
  builds: number;
}
