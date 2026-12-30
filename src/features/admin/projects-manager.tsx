"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { QueryState } from "@/components/shared/query-state";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { AFFECTED_BY } from "@/lib/api/affected";
import type { AdminProject } from "@/lib/types";
import { ProjectRow } from "./components/project-row";
import { usePagedSearch } from "./use-paged-search";

const AFFECTED = ["/admin", ...AFFECTED_BY.project];

const deleteWarning = (project: AdminProject) =>
  `Permanently removes ${project.name}, owned by ${project.owner_email ?? "its owner"}, with all ${project.tasks} tasks, ${project.notes} notes, ${project.files} files, ${project.credentials} credentials and ${project.builds} builds. This is recorded in the audit log.`;

/** Admin oversight: every project in the workspace, with its owner and content counts. */
export function ProjectsManager() {
  const { page, q, search, pagination } = usePagedSearch<AdminProject>("/admin/projects");
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "project", path: "/admin/projects", affects: AFFECTED });

  return (
    <>
      <div className="mb-4 md:max-w-sm">
        <SearchInput {...search} placeholder="Search by project or owner" />
      </div>

      <Card className="overflow-hidden">
        <QueryState
          query={page}
          errorTitle="Projects didn't load"
          empty={page.data?.items.length === 0 && <EmptyState title="No projects" description={q ? `Nothing matches "${q}".` : "Nobody has created a project yet."} />}
        >
          {({ items }) => (
            <ul className="divide-y divide-line">
              {items.map((project) => (
                <ProjectRow key={project.id} project={project} onDelete={() => askToDelete({ id: project.id, description: deleteWarning(project) })} />
              ))}
            </ul>
          )}
        </QueryState>
        <Pagination {...pagination} />
      </Card>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-faint">
        <ExternalLink className="size-3" /> Admins manage projects here; content inside is private to its members.{" "}
        <Link href="/admin/audit" className="text-accent hover:underline">Every deletion is audited.</Link>
      </p>
      {deleteDialog}
    </>
  );
}
