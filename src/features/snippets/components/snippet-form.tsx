"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ProjectSelect } from "@/components/shared/project-select";
import { TagPicker } from "@/components/shared/tag-picker";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { LANGUAGES, options } from "@/lib/constants";
import { showFieldErrors } from "@/lib/forms";
import { handleTabIndent } from "@/lib/text-indent";
import type { Snippet } from "@/lib/types";
import { snippetSchema, toPayload, toValues, type SnippetValues } from "../schema";

function CodeField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor="snippet-code" className="text-[13px] font-medium">Code</label>
      <textarea
        id="snippet-code"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => handleTabIndent(event, onChange)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        rows={12}
        aria-invalid={error ? true : undefined}
        className="w-full resize-y rounded-[var(--radius-control)] border border-line bg-surface-2 p-3 font-mono text-[13px] leading-relaxed focus:border-accent focus:outline-none"
      />
      {error && <p className="text-[13px] text-coral">{error}</p>}
    </div>
  );
}

export function SnippetForm({ snippet, onClose }: { snippet?: Snippet; onClose: () => void }) {
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<SnippetValues>({
    resolver: zodResolver(snippetSchema),
    values: toValues(snippet),
  });

  const onSubmit = (values: SnippetValues) =>
    runMutation(() => (snippet ? api.patch(`/snippets/${snippet.id}`, toPayload(values)) : api.post("/snippets", toPayload(values))), {
      success: snippet ? "Snippet saved" : "Snippet added",
      failure: snippet ? "Snippet not saved" : "Snippet not added",
      affects: AFFECTED_BY.snippet,
      onSuccess: onClose,
      onError: (error) => showFieldErrors(error, setError),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_11rem]">
        <TextField label="Title" autoFocus={!snippet} placeholder="e.g. Debounce hook" error={errors.title?.message} {...register("title")} />
        <SelectField label="Language" options={options(LANGUAGES)} {...register("language")} />
      </div>
      <TextField label="Description" placeholder="When to use it (optional)" error={errors.description?.message} {...register("description")} />
      <Controller control={control} name="code" render={({ field }) => <CodeField value={field.value} onChange={field.onChange} error={errors.code?.message} />} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ProjectSelect {...register("project_id")} />
        <CheckboxField label="Favorite" className="self-end pb-2.5" {...register("is_favorite")} />
      </div>
      <Controller control={control} name="tag_ids" render={({ field }) => <TagPicker value={field.value} onChange={field.onChange} />} />
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel={snippet ? "Save snippet" : "Add snippet"} />
    </form>
  );
}
