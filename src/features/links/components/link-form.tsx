"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ProjectSelect } from "@/components/shared/project-select";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { LINK_TYPE, options } from "@/lib/constants";
import { showFieldErrors } from "@/lib/forms";
import type { LinkItem } from "@/lib/types";
import { guessType } from "../link-types";
import { linkSchema, toPayload, toValues, type LinkValues } from "../schema";

export function LinkForm({ link, projectId, onClose }: { link?: LinkItem; projectId?: string; onClose: () => void }) {
  const { register, handleSubmit, setValue, getValues, setError, formState: { errors, isSubmitting } } = useForm<LinkValues>({
    resolver: zodResolver(linkSchema),
    values: toValues(link, projectId),
  });

  const onSubmit = (values: LinkValues) =>
    runMutation(() => (link ? api.patch(`/links/${link.id}`, toPayload(values)) : api.post("/links", toPayload(values))), {
      success: link ? "Link saved" : "Link added",
      failure: link ? "Link not saved" : "Link not added",
      affects: AFFECTED_BY.link,
      onSuccess: onClose,
      onError: (error) => showFieldErrors(error, setError),
    });

  function fillType(url: string) {
    const guessed = guessType(url);
    if (guessed && getValues("type") === "other") setValue("type", guessed);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextField
        label="URL"
        type="url"
        inputMode="url"
        autoFocus={!link}
        placeholder="https://"
        error={errors.url?.message}
        {...register("url", { onBlur: (event) => fillType(event.target.value) })}
      />
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <TextField label="Name" placeholder="e.g. Production dashboard" error={errors.name?.message} {...register("name")} />
        <SelectField label="Type" options={options(LINK_TYPE)} {...register("type")} />
      </div>
      <TextField label="Description" placeholder="Optional" error={errors.description?.message} {...register("description")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ProjectSelect {...register("project_id")} />
        <CheckboxField label="Pin to top" className="self-end pb-2.5" {...register("is_pinned")} />
      </div>
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel={link ? "Save link" : "Add link"} />
    </form>
  );
}
