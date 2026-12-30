"use client";

import { Download, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { FolderIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { ActionMenu } from "@/components/ui/action-menu";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { useItemDialog } from "@/hooks/use-item-dialog";
import { useSearchQuery } from "@/hooks/use-search-query";
import { useViewMode, type ViewMode } from "@/hooks/use-view-mode";
import { AFFECTED_BY } from "@/lib/api/affected";
import { FILE_CATEGORY, options } from "@/lib/constants";
import type { FileCategory, Page, StoredFile } from "@/lib/types";
import { formatBytes } from "@/lib/utils";
import { FileCard } from "./components/file-card";
import { FileForm } from "./components/file-form";
import { FileCompactRow, FileRow } from "./components/file-row";
import { UploadZone } from "./components/upload-zone";
import { openFile } from "./file-actions";

const LAYOUT = {
  grid: { Item: FileCard, className: "grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" },
  list: { Item: FileRow, className: "divide-y divide-line" },
  compact: { Item: FileCompactRow, className: "divide-y divide-line" },
} satisfies Record<ViewMode, unknown>;

/** Files page, also embedded in a project's Files tab (pass `projectId`). */
export function FilesView({ projectId }: { projectId?: string }) {
  const embedded = Boolean(projectId);
  const [category, setCategory] = useState<"" | FileCategory>("");
  const { query, setQuery, q } = useSearchQuery();
  const [view, setView] = useViewMode("files", "grid");
  const { Item, className } = LAYOUT[view];
  const dialog = useItemDialog<StoredFile>();
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "file", path: "/files", affects: AFFECTED_BY.file });
  const files = useApi<Page<StoredFile>>("/files", { project_id: projectId, category, q, limit: 200 });
  const totalSize = files.data?.items.reduce((sum, file) => sum + file.size_bytes, 0) ?? 0;
  const filtered = Boolean(q || category);

  const renderMenu = (file: StoredFile) => (
    <ActionMenu
      items={[
        { label: "Open", icon: ExternalLink, onSelect: () => openFile(file.id) },
        { label: "Download", icon: Download, onSelect: () => openFile(file.id, { download: true }) },
        { label: "Edit details", icon: Pencil, onSelect: () => dialog.edit(file) },
        { label: "Delete", icon: Trash2, danger: true, onSelect: () => askToDelete({ id: file.id, description: `"${file.name}" will be removed from storage permanently.` }) },
      ]}
    />
  );

  return (
    <>
      {!embedded && <PageHeader title="Files" description={files.data ? `${files.data.total} files · ${formatBytes(totalSize)}` : "Screenshots, PDFs, designs and docs, stored privately."} />}
      <UploadZone projectId={projectId} />

      <div className="mt-6 mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterChips label="Category" value={category} onChange={setCategory} options={[{ value: "", label: "All" }, ...options(FILE_CATEGORY)]} />
        <div className="flex gap-2">
          <SearchInput value={query} onValueChange={setQuery} placeholder="Search files" className="flex-1 lg:w-64" />
          <ViewToggle value={view} onChange={setView} />
        </div>
      </div>

      <Card className="overflow-hidden">
        <QueryState
          query={files}
          errorTitle="Files didn't load"
          empty={files.data?.items.length === 0 && (
            <EmptyState
              illustration={<FolderIllustration />}
              title={filtered ? "No matching files" : "No files yet"}
              description={filtered ? "Try another category or search." : "Upload screenshots, specs and designs so they live next to the project."}
            />
          )}
        >
          {({ items }) => (
            <ul className={className}>
              {items.map((file) => <Item key={file.id} file={file} showProject={!embedded} menu={renderMenu(file)} />)}
            </ul>
          )}
        </QueryState>
      </Card>

      <Modal open={dialog.isOpen} onClose={dialog.close} title="Edit file details">
        {dialog.item && <FileForm file={dialog.item} onClose={dialog.close} />}
      </Modal>
      {deleteDialog}
    </>
  );
}
