"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { TimelineIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { ActionMenu } from "@/components/ui/action-menu";
import { AddButton } from "@/components/ui/add-button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { CardGridSkeleton } from "@/components/ui/list-skeleton";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { SelectField } from "@/components/ui/select-field";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { useItemDialog } from "@/hooks/use-item-dialog";
import { useSearchQuery } from "@/hooks/use-search-query";
import { useViewMode } from "@/hooks/use-view-mode";
import { AFFECTED_BY } from "@/lib/api/affected";
import { LINK_TYPE, options } from "@/lib/constants";
import type { LinkItem, LinkType, Page } from "@/lib/types";
import { LinkCard } from "./components/link-card";
import { LinkForm } from "./components/link-form";
import { LinkRow } from "./components/link-row";

/** Links page, also embedded in a project's Links tab (pass `projectId`). */
export function LinksView({ projectId, openNew = false }: { projectId?: string; openNew?: boolean }) {
  const embedded = Boolean(projectId);
  const { query, setQuery, q } = useSearchQuery();
  const [type, setType] = useState<"" | LinkType>("");
  const [view, setView] = useViewMode("links", "grid");
  const dialog = useItemDialog<LinkItem>(openNew);
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "link", path: "/links", affects: AFFECTED_BY.link });
  const links = useApi<Page<LinkItem>>("/links", { project_id: projectId, type, q, limit: 200 });
  const filtered = Boolean(q || type);

  const renderActions = (link: LinkItem) => (
    <>
      <CopyButton text={link.url} label="Copy URL" toastLabel="URL copied" />
      <ActionMenu
        items={[
          { label: "Edit", icon: Pencil, onSelect: () => dialog.edit(link) },
          { label: "Delete", icon: Trash2, danger: true, onSelect: () => askToDelete({ id: link.id, description: `"${link.name}" will be removed.` }) },
        ]}
      />
    </>
  );

  return (
    <>
      {!embedded && (
        <PageHeader
          title="Links"
          description="Repos, dashboards, docs and environments in one place."
          actions={<AddButton onClick={dialog.create} className="w-full md:w-auto">Add link</AddButton>}
        />
      )}
      <div className="mb-5 flex gap-2">
        <SearchInput value={query} onValueChange={setQuery} placeholder="Search links" className="flex-1 md:max-w-sm" />
        <SelectField aria-label="Filter by type" placeholder="All types" value={type} onChange={(event) => setType(event.target.value as "" | LinkType)} options={options(LINK_TYPE)} className="w-36" />
        <ViewToggle value={view} onChange={setView} />
        {embedded && <AddButton onClick={dialog.create}>Add</AddButton>}
      </div>

      <QueryState
        query={links}
        errorTitle="Links didn't load"
        skeleton={<CardGridSkeleton />}
        framed
        empty={links.data?.items.length === 0 && (
          <EmptyState
            illustration={<TimelineIllustration />}
            title={filtered ? "No matching links" : "No links yet"}
            description={filtered ? "Try another search or type." : "Save the dashboards and URLs you open every day."}
            action={!filtered && <AddButton onClick={dialog.create}>Add link</AddButton>}
          />
        )}
      >
        {({ items }) =>
          view === "grid" ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((link) => <LinkCard key={link.id} link={link} showProject={!embedded} actions={renderActions(link)} />)}
            </div>
          ) : (
            <Card className="overflow-hidden">
              <ul className="divide-y divide-line">
                {items.map((link) => <LinkRow key={link.id} link={link} compact={view === "compact"} showProject={!embedded} actions={renderActions(link)} />)}
              </ul>
            </Card>
          )
        }
      </QueryState>

      <Modal open={dialog.isOpen} onClose={dialog.close} title={dialog.item ? "Edit link" : "Add link"}>
        {dialog.isOpen && <LinkForm link={dialog.item} projectId={projectId} onClose={dialog.close} />}
      </Modal>
      {deleteDialog}
    </>
  );
}
