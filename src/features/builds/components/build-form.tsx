"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ProjectSelect } from "@/components/shared/project-select";
import { TextAreaField, TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { BUILD_STATUS, PLATFORM, options } from "@/lib/constants";
import { isConflict, showFieldErrors } from "@/lib/forms";
import type { Build } from "@/lib/types";
import { buildSchema, toChanges, toValues, type BuildInput, type BuildValues } from "../schema";

export function BuildForm({ build, projectId, onClose }: { build?: Build; projectId?: string; onClose: () => void }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<BuildInput, unknown, BuildValues>({
    resolver: zodResolver(buildSchema),
    values: toValues(build, projectId),
  });

  function showError(error: unknown) {
    if (!isConflict(error)) return showFieldErrors(error, setError);
    setError("build_number", { message: error.message });
    return true;
  }

  const onSubmit = (values: BuildValues) =>
    runMutation(() => (build ? api.patch(`/builds/${build.id}`, toChanges(values)) : api.post("/builds", { project_id: values.project_id, ...toChanges(values) })), {
      success: build ? "Build saved" : "Build recorded",
      failure: build ? "Build not saved" : "Build not recorded",
      affects: AFFECTED_BY.build,
      onSuccess: onClose,
      onError: showError,
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {!build && <ProjectSelect noneLabel="Choose a project" error={errors.project_id?.message} {...register("project_id")} />}
      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Platform" options={options(PLATFORM)} {...register("platform")} />
        <SelectField label="Status" options={options(BUILD_STATUS)} {...register("status")} />
        <TextField label="Version" placeholder="1.4.0" error={errors.version?.message} {...register("version")} />
        <TextField label="Build number" type="number" inputMode="numeric" placeholder="42" error={errors.build_number?.message} {...register("build_number")} />
        <TextField label="Branch" placeholder="main" error={errors.branch?.message} {...register("branch")} />
        <TextField label="Commit SHA" placeholder="a1b2c3d" className="font-mono" error={errors.commit_sha?.message} {...register("commit_sha")} />
      </div>
      <TextAreaField label="Release notes" rows={5} placeholder="What changed? (Markdown)" error={errors.release_notes?.message} {...register("release_notes")} />
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel={build ? "Save build" : "Record build"} />
    </form>
  );
}
