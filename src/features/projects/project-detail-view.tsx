"use client";

import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityTimeline } from "@/features/activity/activity-timeline";
import { BuildsView } from "@/features/builds/builds-view";
import { FilesView } from "@/features/files/files-view";
import { LinksView } from "@/features/links/links-view";
import { NotesView } from "@/features/notes/notes-view";
import { TasksView } from "@/features/tasks/tasks-view";
import { VaultHub } from "@/features/vault/vault-hub";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { AFFECTED_BY } from "@/lib/api/affected";
import { ApiError } from "@/lib/api/client";
import type { ProjectDetail } from "@/lib/types";
import { ProjectForm } from "./components/project-form";
import { ProjectHero } from "./components/project-hero";
import { ProjectTabBar } from "./components/project-tab-bar";
import { ProjectOverview } from "./overview/project-overview";
import type { ProjectTab } from "./project-tabs";
import { ProjectTeam } from "./team/project-team";
import { useAssignThumbnails } from "./thumbnail/project-thumbnail";

function TabContent({ tab, project, onTab }: { tab: ProjectTab; project: ProjectDetail; onTab: (tab: ProjectTab) => void }) {
  switch (tab) {
    case "overview":
      return <ProjectOverview project={project} onTab={onTab} />;
    case "team":
      return <ProjectTeam projectId={project.id} />;
    case "tasks":
      return <TasksView projectId={project.id} projectDates={{ start: project.start_date, target: project.target_date }} />;
    case "notes":
      return <NotesView projectId={project.id} />;
    case "files":
      return <FilesView projectId={project.id} />;
    case "links":
      return <LinksView projectId={project.id} />;
    case "vault":
      return <VaultHub projectId={project.id} />;
    case "builds":
      return <BuildsView projectId={project.id} />;
    case "activity":
      return <ActivityTimeline projectId={project.id} />;
  }
}

const deleteWarning = ({ name, counts }: ProjectDetail) =>
  `This permanently deletes ${name} with its ${counts.tasks} tasks, ${counts.notes} notes, ${counts.files} files, ${counts.links} links, ${counts.credentials} credentials and ${counts.builds} builds. Snippets are kept.`;

export function ProjectDetailView({ projectId, initialTab = "overview" }: { projectId: string; initialTab?: ProjectTab }) {
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState<ProjectTab>(initialTab);
  const [editing, setEditing] = useState(false);
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "project", path: "/projects", affects: AFFECTED_BY.project });
  const { data: project, error, isLoading, mutate } = useApi<ProjectDetail>(`/projects/${projectId}`);
  useAssignThumbnails(useMemo(() => project && [project], [project]));

  function openTab(next: ProjectTab) {
    setTab(next);
    router.replace(next === "overview" ? pathname : `${pathname}?tab=${next}`, { scroll: false });
  }

  if (isLoading && !project) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-56 w-full rounded-[var(--radius-card)]" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }
  if (error || !project) {
    const missing = error instanceof ApiError && error.status === 404;
    return (
      <Card>
        <ErrorState title={missing ? "Project not found" : "Project didn't load"} message={error?.message} onRetry={() => mutate()} />
      </Card>
    );
  }

  const actions = (
    <>
      {project.role !== "viewer" && (
        <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
          <Pencil className="size-3.5" /> Edit
        </Button>
      )}
      {project.role === "owner" && (
        <Button
          variant="ghost"
          size="sm"
          className="text-coral"
          onClick={() => askToDelete({ id: project.id, description: deleteWarning(project), onDeleted: () => router.replace("/projects") })}
        >
          <Trash2 className="size-3.5" /> Delete
        </Button>
      )}
    </>
  );

  return (
    <>
      <Link href="/projects" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Projects
      </Link>
      <ProjectHero project={project} actions={actions} />
      <ProjectTabBar value={tab} onChange={openTab} counts={project.counts} />
      <div role="tabpanel"><TabContent tab={tab} project={project} onTab={openTab} /></div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit project" className="md:max-w-2xl">
        {editing && <ProjectForm project={project} onClose={() => setEditing(false)} />}
      </Modal>
      {deleteDialog}
    </>
  );
}
