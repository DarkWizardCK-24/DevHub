"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyedMutator } from "swr";
import { toast } from "sonner";
import { refresh } from "@/hooks/use-api";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api, errorMessage } from "@/lib/api/client";
import { orNull } from "@/lib/forms";
import type { Note } from "@/lib/types";

const AUTOSAVE_MS = 1000;

export type NoteDraft = Pick<Note, "title" | "content" | "folder" | "project_id">;
export type SaveState = "saved" | "dirty" | "saving" | "error";

const toDraft = ({ title, content, folder, project_id }: Note): NoteDraft => ({ title, content, folder, project_id });

/**
 * The note being edited, autosaved one second after typing stops.
 *
 * Once editing starts the draft is the source of truth, so a refetch never overwrites what is
 * being typed. Saves run one after another (an older text can't land last), and edits that are
 * still waiting are sent when the editor closes.
 */
export function useNoteDraft(noteId: string, note: Note | undefined, mutate: KeyedMutator<Note>) {
  const [draft, setDraft] = useState<NoteDraft | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const unsent = useRef<NoteDraft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const current = draft ?? (note ? toDraft(note) : null);

  const send = useCallback(async () => {
    const values = unsent.current;
    if (!values) return;
    if (!values.title.trim()) return setSaveState("error");
    unsent.current = null;
    setSaveState("saving");
    try {
      const saved = await api.patch<Note>(`/notes/${noteId}`, { ...values, title: values.title.trim(), folder: orNull(values.folder ?? "") });
      await mutate(saved, { revalidate: false });
      setSaveState(unsent.current ? "dirty" : "saved");
      refresh(...AFFECTED_BY.note);
    } catch (error) {
      unsent.current ??= values; // retried with the next edit or Ctrl+S
      setSaveState("error");
      toast.error("Note not saved", { description: errorMessage(error) });
    }
  }, [noteId, mutate]);

  const save = useCallback(() => {
    clearTimeout(timer.current);
    queue.current = queue.current.then(send);
  }, [send]);

  function change(changes: Partial<NoteDraft>) {
    if (!current) return;
    const next = { ...current, ...changes };
    setDraft(next);
    setSaveState("dirty");
    unsent.current = next;
    clearTimeout(timer.current);
    timer.current = setTimeout(save, AUTOSAVE_MS);
  }

  /** Forget unsaved edits, e.g. because the note is being deleted. */
  function discard() {
    clearTimeout(timer.current);
    unsent.current = null;
  }

  useEffect(() => save, [save]); // on unmount: send what's still waiting

  useEffect(() => {
    if (saveState === "saved") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saveState]);

  return { draft: current, saveState, change, save, discard };
}
