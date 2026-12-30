import { z } from "zod";
import { CREDENTIAL_TYPE, ENVIRONMENT, keysOf } from "@/lib/constants";
import { orNull } from "@/lib/forms";
import type { Credential } from "@/lib/types";
import { KIND, type VaultKind } from "./kinds";

export const credentialSchema = z.object({
  name: z.string().trim().min(1, "Give it a name").max(120),
  type: z.enum(keysOf(CREDENTIAL_TYPE)),
  environment: z.enum(keysOf(ENVIRONMENT)),
  identifier: z.string().max(255),
  account_role: z.string().trim().max(80),
  url: z.union([z.literal(""), z.string().trim().url("Enter a full URL")]),
  secret: z.string().max(10_000),
  notes: z.string().max(5_000),
  project_id: z.string(),
});
export type CredentialValues = z.infer<typeof credentialSchema>;

/** `secret` and `notes` always start empty: saved values are never sent to the browser to prefill a form. */
export const toValues = (kind: VaultKind, credential?: Credential, projectId = ""): CredentialValues => ({
  name: credential?.name ?? "",
  type: credential?.type ?? KIND[kind].defaultType,
  environment: credential?.environment ?? "development",
  identifier: credential?.identifier ?? "",
  account_role: credential?.account_role ?? "",
  url: credential?.url ?? "",
  secret: "",
  notes: "",
  project_id: credential?.project_id ?? projectId,
});

/** Leaves out an empty `secret` or `notes`, which tells the API to keep the current one. */
export const toPayload = (kind: VaultKind, { secret, notes, ...values }: CredentialValues) => ({
  ...values,
  identifier: orNull(values.identifier),
  account_role: kind === "accounts" ? orNull(values.account_role) : null,
  url: orNull(values.url),
  project_id: values.project_id || null,
  ...(secret && { secret }),
  ...(notes && { notes }),
});
