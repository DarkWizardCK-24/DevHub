/**
 * Which cached requests go stale when an item of each kind changes.
 * Pass one to `refresh(...)` or `runMutation({ affects })` after saving or deleting.
 */
export const AFFECTED_BY = {
  project: ["/projects", "/dashboard", "/tasks", "/activity"],
  member: ["/projects", "/activity", "/admin/projects"],
  task: ["/tasks", "/dashboard", "/projects", "/activity"],
  note: ["/notes", "/projects", "/dashboard", "/activity"],
  snippet: ["/snippets", "/activity"],
  file: ["/files", "/projects", "/builds", "/dashboard", "/activity"],
  link: ["/links", "/projects", "/activity"],
  credential: ["/credentials", "/projects", "/activity"],
  build: ["/builds", "/files", "/dashboard", "/projects", "/activity"],
} as const satisfies Record<string, readonly string[]>;
