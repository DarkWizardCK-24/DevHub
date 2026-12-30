/** Mirrors backend `app/modules/projects/schemas.py`. */
import type { ProjectRef } from "./common";

export type Priority = "low" | "medium" | "high" | "urgent";

export type ProjectStatus = "planning" | "in_progress" | "on_hold" | "completed" | "archived";

export type MemberRole = "owner" | "editor" | "viewer";

export interface Project {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  priority: Priority;
  category: string | null;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  color: string;
  start_date: string | null;
  target_date: string | null;
  progress: number;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  role: MemberRole;
  open_tasks: number;
  total_tasks: number;
  done_tasks: number;
  overdue_tasks: number;
  estimated_minutes: number;
  actual_minutes: number;
}

export interface ProjectDetail extends Project {
  counts: {
    tasks: number;
    open_tasks: number;
    done_tasks: number;
    notes: number;
    files: number;
    links: number;
    credentials: number;
    builds: number;
    members: number;
  };
}

export interface ProjectOption extends ProjectRef {
  status: ProjectStatus;
}

export interface ProjectMember {
  user_id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  role: MemberRole;
  is_active: boolean;
  joined_at: string;
}
