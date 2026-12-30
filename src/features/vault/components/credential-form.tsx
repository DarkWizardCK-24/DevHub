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
import { CREDENTIAL_TYPE, ENVIRONMENT, options } from "@/lib/constants";
import { showFieldErrors } from "@/lib/forms";
import type { Credential } from "@/lib/types";
import { KIND, type VaultKind } from "../kinds";
import { credentialSchema, toPayload, toValues, type CredentialValues } from "../schema";

/** Create/edit form. When editing, leave the secret empty to keep it or type a new one to rotate it. */
export function CredentialForm({ kind, credential, projectId, onClose }: { kind: VaultKind; credential?: Credential; projectId?: string; onClose: () => void }) {
  const copy = KIND[kind];
  const secretName = copy.secretLabel.toLowerCase();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<CredentialValues>({
    resolver: zodResolver(credentialSchema),
    values: toValues(kind, credential, projectId),
  });

  async function onSubmit(values: CredentialValues) {
    if (!credential && !values.secret) return setError("secret", { message: `Enter the ${secretName}` });
    const payload = toPayload(kind, values);
    await runMutation(() => (credential ? api.patch(`/credentials/${credential.id}`, payload) : api.post("/credentials", payload)), {
      success: credential ? (values.secret ? "Secret rotated" : "Saved") : "Stored securely",
      failure: credential ? "Not saved" : "Not stored",
      affects: AFFECTED_BY.credential,
      onSuccess: onClose,
      onError: (error) => showFieldErrors(error, setError),
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="off" className="space-y-4">
      <TextField label={copy.nameLabel} autoFocus={!credential} placeholder={copy.namePlaceholder} error={errors.name?.message} {...register("name")} />
      {kind === "accounts" && (
        <TextField label="Role" hint="What this account is for: Administrator, QA tester, Customer…" placeholder="Administrator" error={errors.account_role?.message} {...register("account_role")} />
      )}
      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Type" options={options(CREDENTIAL_TYPE).filter((option) => copy.types.includes(option.value))} {...register("type")} />
        <SelectField label="Environment" options={options(ENVIRONMENT)} {...register("environment")} />
      </div>
      <TextField label={copy.identifierLabel} hint={copy.identifierHint} placeholder={copy.identifierPlaceholder} error={errors.identifier?.message} {...register("identifier")} />
      <TextField
        label={credential ? `New ${secretName}` : copy.secretLabel}
        type="password"
        autoComplete="new-password"
        hint={credential ? "Leave empty to keep the current one." : "Encrypted before it's stored. Never logged."}
        error={errors.secret?.message}
        {...register("secret")}
      />
      <TextAreaField
        label={credential ? `Replace ${copy.notesLabel.toLowerCase()}` : copy.notesLabel}
        rows={2}
        hint={credential?.has_notes ? "Existing details are kept unless you type new ones." : copy.notesHint}
        error={errors.notes?.message}
        {...register("notes")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="URL" type="url" placeholder="Login page or dashboard" error={errors.url?.message} {...register("url")} />
        <ProjectSelect {...register("project_id")} />
      </div>
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel={credential ? "Save changes" : "Store securely"} />
    </form>
  );
}
