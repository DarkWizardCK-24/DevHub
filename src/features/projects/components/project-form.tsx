"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { TextAreaField, TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { PRIORITY, PROJECT_STATUS, options } from "@/lib/constants";
import { isConflict, showFieldErrors } from "@/lib/forms";
import type { Project } from "@/lib/types";
import { projectSchema, toPayload, toValues, type ProjectValues } from "../schema";
import { ColorPicker } from "./color-picker";
import { TechInput } from "./tech-input";

function ProgressField({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[13px] font-medium">
        <label htmlFor="progress">Progress</label>
        <span className="tabular-nums text-muted">{value}%</span>
      </div>
      <input id="progress" type="range" min={0} max={100} step={5} value={value} onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-[var(--accent)]" />
    </div>
  );
}

export function ProjectForm({ project, onClose, onSaved }: { project?: Project; onClose: () => void; onSaved?: (project: Project) => void }) {
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ProjectValues>({
    resolver: zodResolver(projectSchema),
    values: toValues(project),
  });

  function showError(error: unknown) {
    if (!isConflict(error)) return showFieldErrors(error, setError);
    setError("name", { message: error.message });
    return true;
  }

  const onSubmit = (values: ProjectValues) =>
    runMutation(() => (project ? api.patch<Project>(`/projects/${project.id}`, toPayload(values)) : api.post<Project>("/projects", toPayload(values))), {
      success: project ? "Project saved" : "Project created",
      failure: project ? "Project not saved" : "Project not created",
      affects: AFFECTED_BY.project,
      onSuccess: (saved) => {
        onClose(); // before onSaved: closing can clear ?new=1, which would undo a navigation
        onSaved?.(saved);
      },
      onError: showError,
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextField label="Name" autoFocus placeholder="e.g. DevHub" error={errors.name?.message} {...register("name")} />
      <TextAreaField label="Description" rows={3} placeholder="What is it, and who is it for?" error={errors.description?.message} {...register("description")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField label="Status" options={options(PROJECT_STATUS)} {...register("status")} />
        <SelectField label="Priority" options={options(PRIORITY)} {...register("priority")} />
        <TextField label="Category" placeholder="Web app, Mobile…" error={errors.category?.message} {...register("category")} />
      </div>
      <Controller control={control} name="technologies" render={({ field }) => <TechInput value={field.value} onChange={field.onChange} error={errors.technologies?.message} />} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="GitHub repository" type="url" placeholder="https://github.com/…" error={errors.github_url?.message} {...register("github_url")} />
        <TextField label="Live URL" type="url" placeholder="https://…" error={errors.live_url?.message} {...register("live_url")} />
        <TextField label="Start date" type="date" error={errors.start_date?.message} {...register("start_date")} />
        <TextField label="Expected completion" type="date" error={errors.target_date?.message} {...register("target_date")} />
      </div>
      <Controller control={control} name="progress" render={({ field }) => <ProgressField value={field.value} onChange={field.onChange} />} />
      <Controller control={control} name="color" render={({ field }) => <ColorPicker value={field.value} onChange={field.onChange} />} />
      <CheckboxField label="Pin to the top of lists" {...register("is_pinned")} />
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel={project ? "Save project" : "Create project"} />
    </form>
  );
}
