"use client";

import { ArrowLeft, Pin, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type KeyboardEvent } from "react";
import { ProjectSelect } from "@/components/shared/project-select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Markdown } from "@/components/ui/markdown";
import { Skeleton } from "@/components/ui/skeleton";
import { runMutation } from "@/hooks/run-mutation";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { handleTabIndent } from "@/lib/text-indent";
import type { Note } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EditorModeTabs, type EditorMode } from "./components/editor-mode";
import { SaveStatus } from "./components/save-status";
import { useNoteDraft } from "./use-note-draft";

const PLACEHOLDER = "# Heading\n\nWrite in Markdown. **bold**, `code`, - lists, | tables |\n\nCtrl+S saves immediately.";

/** Markdown editor with autosave. Closing the tab with unsaved changes triggers the browser's warning. */
export function NoteEditor({ noteId }: { noteId: string }) {
  const router = useRouter();
  const { data: note, error, isLoading, mutate } = useApi<Note>(`/notes/${noteId}`, undefined, { revalidateOnFocus: false });
  const { draft, saveState, change, save, discard } = useNoteDraft(noteId, note, mutate);
  const [mode, setMode] = useState<EditorMode>("write");
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "note", path: "/notes", affects: AFFECTED_BY.note });

  if (isLoading && !note) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-[60vh] w-full rounded-[var(--radius-card)]" />
      </div>
    );
  }
  if (error || !note || !draft) {
    return <Card><ErrorState title="This note didn't load" message={error?.message ?? "It may have been deleted."} onRetry={() => mutate()} /></Card>;
  }

  const togglePin = () =>
    runMutation(() => api.patch<Note>(`/notes/${noteId}`, { is_pinned: !note.is_pinned }), {
      failure: note.is_pinned ? "Note not unpinned" : "Note not pinned",
      affects: AFFECTED_BY.note,
    });

  const remove = () =>
    askToDelete({
      id: noteId,
      description: `"${note.title}" will be permanently deleted.`,
      onDeleted: () => {
        discard();
        router.replace("/notes");
      },
    });

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "s" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      save();
      return;
    }
    handleTabIndent(event, (content) => change({ content }));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/notes" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-raised hover:text-ink" aria-label="Back to notes">
          <ArrowLeft className="size-5" />
        </Link>
        <div className="text-xs"><SaveStatus state={saveState} savedAt={note.updated_at} untitled={!draft.title.trim()} /></div>
        <div className="ml-auto flex items-center gap-1">
          <Button size="icon" variant="ghost" aria-label={note.is_pinned ? "Unpin note" : "Pin note"} onClick={togglePin}>
            <Pin className={cn("size-4", note.is_pinned && "fill-accent text-accent")} />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Delete note" className="hover:text-coral" onClick={remove}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      <input
        value={draft.title}
        onChange={(event) => change({ title: event.target.value })}
        maxLength={200}
        aria-label="Title"
        placeholder="Untitled"
        className="w-full bg-transparent font-sans text-2xl font-semibold tracking-tight text-ink placeholder:text-faint focus:outline-none md:text-[28px]"
      />

      <div className="grid gap-3 sm:grid-cols-[minmax(0,12rem)_minmax(0,16rem)_1fr] sm:items-end">
        <input
          value={draft.folder ?? ""}
          onChange={(event) => change({ folder: event.target.value })}
          maxLength={80}
          placeholder="Folder"
          aria-label="Folder"
          className="h-10 rounded-[var(--radius-control)] border border-line bg-surface-2 px-3 text-sm placeholder:text-faint focus:border-accent focus:outline-none"
        />
        <ProjectSelect label="" aria-label="Project" value={draft.project_id ?? ""} onChange={(event) => change({ project_id: event.target.value || null })} />
        <EditorModeTabs value={mode} onChange={setMode} />
      </div>

      <div className={cn("grid gap-4", mode === "split" && "lg:grid-cols-2")}>
        {mode !== "preview" && (
          <textarea
            value={draft.content}
            onChange={(event) => change({ content: event.target.value })}
            onKeyDown={onKeyDown}
            spellCheck
            aria-label="Note content (Markdown)"
            placeholder={PLACEHOLDER}
            className="min-h-[60vh] w-full resize-y rounded-[var(--radius-card)] border border-line bg-surface p-4 font-mono text-[13.5px] leading-relaxed placeholder:text-faint focus:border-accent focus:outline-none"
          />
        )}
        {mode !== "write" && (
          <Card className={cn("min-h-[60vh] p-5 md:p-7", mode === "split" && "max-h-[75vh] overflow-y-auto")}>
            {draft.content.trim() ? <Markdown content={draft.content} /> : <p className="text-sm text-faint">Nothing to preview yet.</p>}
          </Card>
        )}
      </div>
      {deleteDialog}
    </div>
  );
}
