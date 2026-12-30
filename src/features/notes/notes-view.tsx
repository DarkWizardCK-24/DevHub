"use client";

import { useState } from "react";
import { TimelineIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { AddButton } from "@/components/ui/add-button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useApi } from "@/hooks/use-api";
import { useItemDialog } from "@/hooks/use-item-dialog";
import { useSearchQuery } from "@/hooks/use-search-query";
import { useViewMode } from "@/hooks/use-view-mode";
import type { NoteSummary, Page } from "@/lib/types";
import { NewNoteForm } from "./components/new-note-form";
import { NoteCard } from "./components/note-card";
import { NoteCompactRow, NoteRow } from "./components/note-row";

/** Notes page, also embedded in a project's Notes tab (pass `projectId`). */
export function NotesView({ projectId, openNew = false }: { projectId?: string; openNew?: boolean }) {
  const embedded = Boolean(projectId);
  const { query, setQuery, q } = useSearchQuery();
  const [folder, setFolder] = useState("");
  const [view, setView] = useViewMode("notes", "list");
  const dialog = useItemDialog(openNew);
  const { data: folders = [] } = useApi<string[]>("/notes/folders");
  const notes = useApi<Page<NoteSummary>>("/notes", { project_id: projectId, folder, q, limit: 200 });
  const filtered = Boolean(q || folder);

  const renderList = ({ items }: Page<NoteSummary>) => {
    if (view === "grid") {
      return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((note) => <NoteCard key={note.id} note={note} showProject={!embedded} />)}</div>;
    }
    const Row = view === "compact" ? NoteCompactRow : NoteRow;
    return (
      <Card className="overflow-hidden">
        <ul className="divide-y divide-line">{items.map((note) => <Row key={note.id} note={note} showProject={!embedded} />)}</ul>
      </Card>
    );
  };

  return (
    <>
      {!embedded && (
        <PageHeader
          title="Notes"
          description="Markdown documentation: architecture, APIs, decisions, runbooks."
          actions={<AddButton onClick={dialog.create} className="w-full md:w-auto">New note</AddButton>}
        />
      )}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {folders.length > 0 ? (
          <FilterChips label="Folder" value={folder} onChange={setFolder} options={[{ value: "", label: "All notes" }, ...folders.map((name) => ({ value: name, label: name }))]} />
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <SearchInput value={query} onValueChange={setQuery} placeholder="Search notes" className="flex-1 md:w-64" />
          <ViewToggle value={view} onChange={setView} />
          {embedded && <AddButton onClick={dialog.create}>New note</AddButton>}
        </div>
      </div>

      <QueryState
        query={notes}
        errorTitle="Notes didn't load"
        skeleton={<Card><ListSkeleton /></Card>}
        framed
        empty={notes.data?.items.length === 0 && (
          <EmptyState
            illustration={<TimelineIllustration />}
            title={filtered ? "No matching notes" : "No notes yet"}
            description={filtered ? "Try another search or folder." : "Write down how things work while you still remember."}
            action={!filtered && <AddButton onClick={dialog.create}>New note</AddButton>}
          />
        )}
      >
        {renderList}
      </QueryState>

      <Modal open={dialog.isOpen} onClose={dialog.close} title="New note" description="Start blank or from a template." className="md:max-w-lg">
        {dialog.isOpen && <NewNoteForm projectId={projectId} onClose={dialog.close} />}
      </Modal>
    </>
  );
}
