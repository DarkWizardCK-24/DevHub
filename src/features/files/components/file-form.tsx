"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ProjectSelect } from "@/components/shared/project-select";
import { TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { FILE_CATEGORY, keysOf, options } from "@/lib/constants";
import { orNull, showFieldErrors } from "@/lib/forms";
import type { StoredFile } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(1, "The file needs a name").max(255),
  description: z.string().max(2000),
  category: z.enum(keysOf(FILE_CATEGORY)),
  project_id: z.string(),
});
type Values = z.infer<typeof schema>;

/** Edits a stored file's details; the file itself can't be replaced. */
export function FileForm({ file, onClose }: { file: StoredFile; onClose: () => void }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    values: { name: file.name, description: file.description ?? "", category: file.category, project_id: file.project_id ?? "" },
  });

  const onSubmit = (values: Values) =>
    runMutation(() => api.patch(`/files/${file.id}`, { ...values, description: orNull(values.description), project_id: values.project_id || null }), {
      success: "File details saved",
      failure: "File details not saved",
      affects: AFFECTED_BY.file,
      onSuccess: onClose,
      onError: (error) => showFieldErrors(error, setError),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextField label="Name" maxLength={255} error={errors.name?.message} {...register("name")} />
      <TextField label="Description" maxLength={2000} error={errors.description?.message} {...register("description")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Category" options={options(FILE_CATEGORY)} {...register("category")} />
        <ProjectSelect {...register("project_id")} />
      </div>
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel="Save details" />
    </form>
  );
}
