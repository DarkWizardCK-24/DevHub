"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FolderIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { AddButton } from "@/components/ui/add-button";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { CardGridSkeleton } from "@/components/ui/list-skeleton";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useApi } from "@/hooks/use-api";
import { useItemDialog } from "@/hooks/use-item-dialog";
import { useSearchQuery } from "@/hooks/use-search-query";
import { useViewMode } from "@/hooks/use-view-mode";
import { PROJECT_STATUS } from "@/lib/constants";
import type { Page, Project, ProjectStatus } from "@/lib/types";
import { ProjectCard } from "./components/project-card";
import { ProjectForm } from "./components/project-form";
import { ProjectRow } from "./components/project-row";
import { ProjectTable } from "./components/project-table";
import { useAssignThumbnails } from "./thumbnail/project-thumbnail";

/** "active" is everything that isn't archived, the API's default. */
type StatusFilter = "active" | ProjectStatus;

const STATUS_ORDER: ProjectStatus[] = ["in_progress", "planning", "on_hold", "completed", "archived"];
const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "active", label: "All active" },
  ...STATUS_ORDER.map((status) => ({ value: status, label: PROJECT_STATUS[status].label })),
];

export function ProjectsView({ openNew = false }: { openNew?: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<StatusFilter>("active");
  const { query, setQuery, q } = useSearchQuery();
  const [view, setView] = useViewMode("projects", "grid");
  const dialog = useItemDialog(openNew);
  const projects = useApi<Page<Project>>("/projects", { status: status === "active" ? undefined : status, q, limit: 200 });
  useAssignThumbnails(projects.data?.items);
  const filtered = Boolean(q) || status !== "active";

  const renderList = ({ items }: Page<Project>) => {
    switch (view) {
      case "grid":
        return <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((project) => <ProjectCard key={project.id} project={project} />)}</div>;
      case "list":
        return <div className="space-y-3">{items.map((project) => <ProjectRow key={project.id} project={project} />)}</div>;
      case "compact":
        return <ProjectTable projects={items} />;
    }
  };

  return (
    <>
      <PageHeader
        title="Projects"
        description="Open a project for its pulse, timeline, board, notes, files, links, vault and builds."
        actions={<AddButton onClick={dialog.create} className="w-full md:w-auto">New project</AddButton>}
      />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterChips label="Filter by status" value={status} onChange={setStatus} options={FILTERS} />
        <div className="flex items-center gap-2">
          <SearchInput value={query} onValueChange={setQuery} placeholder="Search projects" className="flex-1 lg:w-72 lg:flex-none" />
          <ViewToggle value={view} onChange={setView} />
        </div>
      </div>

      <QueryState
        query={projects}
        errorTitle="Projects didn't load"
        skeleton={<CardGridSkeleton />}
        framed
        empty={projects.data?.items.length === 0 && (
          <EmptyState
            illustration={<FolderIllustration />}
            title={filtered ? "No matching projects" : "Start your first project"}
            description={filtered ? "Try another filter or search term." : "A project groups everything about one thing you're building."}
            action={!filtered && <AddButton onClick={dialog.create}>New project</AddButton>}
          />
        )}
      >
        {renderList}
      </QueryState>

      <Modal open={dialog.isOpen} onClose={dialog.close} title="New project" className="md:max-w-2xl">
        {dialog.isOpen && <ProjectForm onClose={dialog.close} onSaved={(project) => router.push(`/projects/${project.id}`)} />}
      </Modal>
    </>
  );
}
