"use client";

import { CheckCircle2, Pencil, Trash2, XCircle } from "lucide-react";
import { useState } from "react";
import { RocketIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { ActionMenu } from "@/components/ui/action-menu";
import { AddButton } from "@/components/ui/add-button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { Markdown } from "@/components/ui/markdown";
import { Modal } from "@/components/ui/modal";
import { ViewToggle } from "@/components/ui/view-toggle";
import { runMutation } from "@/hooks/run-mutation";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { useItemDialog } from "@/hooks/use-item-dialog";
import { useViewMode } from "@/hooks/use-view-mode";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { BUILD_STATUS, PLATFORM, options } from "@/lib/constants";
import type { Build, BuildStatus, Page } from "@/lib/types";
import { BuildCard } from "./components/build-card";
import { BuildForm } from "./components/build-form";
import { BuildRow } from "./components/build-row";
import { BuildTable } from "./components/build-table";

const nameOf = (build: Build) => `${PLATFORM[build.platform]} v${build.version}`;

const setStatusOf = (build: Build, status: BuildStatus) =>
  runMutation(() => api.patch(`/builds/${build.id}`, { status }), {
    success: `Marked ${BUILD_STATUS[status].label.toLowerCase()}`,
    failure: "Status not changed",
    affects: AFFECTED_BY.build,
  });

/** Builds page, also embedded in a project's Builds tab (pass `projectId`). */
export function BuildsView({ projectId, openNew = false }: { projectId?: string; openNew?: boolean }) {
  const embedded = Boolean(projectId);
  const [status, setStatus] = useState<"" | BuildStatus>("");
  const [notes, setNotes] = useState<Build | null>(null);
  const [view, setView] = useViewMode("builds", "list");
  const dialog = useItemDialog<Build>(openNew);
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "build", path: "/builds", affects: AFFECTED_BY.build });
  const builds = useApi<Page<Build>>("/builds", { project_id: projectId, status, limit: 100 });

  const renderMenu = (build: Build) => (
    <ActionMenu
      items={[
        { label: "Mark successful", icon: CheckCircle2, onSelect: () => setStatusOf(build, "successful"), hidden: build.status === "successful" },
        { label: "Mark failed", icon: XCircle, onSelect: () => setStatusOf(build, "failed"), hidden: build.status === "failed" },
        { label: "Edit", icon: Pencil, onSelect: () => dialog.edit(build) },
        {
          label: "Delete",
          icon: Trash2,
          danger: true,
          onSelect: () => askToDelete({ id: build.id, description: `${nameOf(build)}${build.artifact ? " and its artifact" : ""} will be permanently deleted.` }),
        },
      ]}
    />
  );

  const renderList = ({ items }: Page<Build>) => {
    if (view === "compact") return <BuildTable builds={items} showProject={!embedded} renderMenu={renderMenu} />;
    const propsOf = (build: Build) => ({ build, showProject: !embedded, menu: renderMenu(build), onShowNotes: () => setNotes(build) });
    return view === "grid" ? (
      <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((build) => <BuildCard key={build.id} {...propsOf(build)} />)}
      </div>
    ) : (
      <ul className="divide-y divide-line">
        {items.map((build) => <BuildRow key={build.id} {...propsOf(build)} onStatus={(next) => setStatusOf(build, next)} />)}
      </ul>
    );
  };

  return (
    <>
      {!embedded && (
        <PageHeader
          title="Builds"
          description="Every release: version, commit, status and artifact."
          actions={<AddButton onClick={dialog.create} className="w-full md:w-auto">Record build</AddButton>}
        />
      )}
      <div className="mb-4 flex items-center justify-between gap-3">
        <FilterChips label="Status" value={status} onChange={setStatus} options={[{ value: "", label: "All" }, ...options(BUILD_STATUS)]} />
        <div className="flex shrink-0 items-center gap-2">
          <ViewToggle value={view} onChange={setView} />
          {embedded && <AddButton onClick={dialog.create} className="shrink-0">Record</AddButton>}
        </div>
      </div>

      <Card className="overflow-hidden">
        <QueryState
          query={builds}
          errorTitle="Builds didn't load"
          empty={builds.data?.items.length === 0 && (
            <EmptyState
              illustration={<RocketIllustration />}
              title={status ? "No builds with this status" : "No builds recorded"}
              description={status ? "Try another status." : "Log each release so you know what shipped, from which commit."}
              action={!status && <AddButton onClick={dialog.create}>Record build</AddButton>}
            />
          )}
        >
          {renderList}
        </QueryState>
      </Card>

      <Modal open={dialog.isOpen} onClose={dialog.close} title={dialog.item ? "Edit build" : "Record build"} className="md:max-w-xl">
        {dialog.isOpen && <BuildForm build={dialog.item} projectId={projectId} onClose={dialog.close} />}
      </Modal>
      <Modal open={notes !== null} onClose={() => setNotes(null)} title={notes ? nameOf(notes) : ""} description="Release notes" className="md:max-w-2xl">
        {notes?.release_notes && <Markdown content={notes.release_notes} />}
      </Modal>
      {deleteDialog}
    </>
  );
}
