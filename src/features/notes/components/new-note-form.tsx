"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ProjectSelect } from "@/components/shared/project-select";
import { TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { orNull, showFieldErrors } from "@/lib/forms";
import type { Note } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NOTE_TEMPLATES, type NoteTemplate } from "../templates";

const schema = z.object({
  title: z.string().trim().min(1, "Give the note a title").max(200),
  folder: z.string().trim().max(80),
  project_id: z.string(),
});
type Values = z.infer<typeof schema>;

function TemplatePicker({ value, onChange }: { value: NoteTemplate; onChange: (template: NoteTemplate) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Template">
      {NOTE_TEMPLATES.map((template) => {
        const active = template.id === value.id;
        return (
          <button
            key={template.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(template)}
            className={cn(
              "flex items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-2 text-left text-xs font-medium transition-colors",
              active ? "border-accent bg-accent-soft text-ink" : "border-line text-muted hover:text-ink",
            )}
          >
            <FileText className="size-3.5 shrink-0" />
            <span className="truncate">{template.title || "Blank"}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Creates a note, blank or from a template, and opens it in the editor. */
export function NewNoteForm({ projectId, onClose }: { projectId?: string; onClose: () => void }) {
  const router = useRouter();
  const [template, setTemplate] = useState(NOTE_TEMPLATES[0]);
  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", folder: "", project_id: projectId ?? "" },
  });

  function pickTemplate(next: NoteTemplate) {
    setTemplate(next);
    setValue("title", next.title);
    setValue("folder", next.folder);
  }

  const onSubmit = ({ title, folder, project_id }: Values) =>
    runMutation(() => api.post<Note>("/notes", { title, folder: orNull(folder), project_id: project_id || null, content: template.content }), {
      failure: "Note not created",
      affects: AFFECTED_BY.note,
      onSuccess: (note) => {
        onClose();
        router.push(`/notes/${note.id}`);
      },
      onError: (error) => showFieldErrors(error, setError),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TemplatePicker value={template} onChange={pickTemplate} />
      <TextField label="Title" autoFocus placeholder="e.g. architecture.md" error={errors.title?.message} {...register("title")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Folder" placeholder="docs, runbooks…" error={errors.folder?.message} {...register("folder")} />
        <ProjectSelect {...register("project_id")} />
      </div>
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel="Create and open" />
    </form>
  );
}
