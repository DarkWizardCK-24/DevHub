import { z } from "zod";
import { LANGUAGES, keysOf } from "@/lib/constants";
import { orNull } from "@/lib/forms";
import type { Snippet } from "@/lib/types";

export const snippetSchema = z.object({
  title: z.string().trim().min(1, "Give the snippet a title").max(200),
  description: z.string().max(2000),
  language: z.enum(keysOf(LANGUAGES)),
  // No trim: indentation is part of the code.
  code: z.string().refine((code) => code.trim().length > 0, "Paste some code").pipe(z.string().max(100_000)),
  project_id: z.string(),
  is_favorite: z.boolean(),
  tag_ids: z.array(z.string()).max(20),
});
export type SnippetValues = z.infer<typeof snippetSchema>;

export const toValues = (snippet?: Snippet): SnippetValues => ({
  title: snippet?.title ?? "",
  description: snippet?.description ?? "",
  language: snippet?.language ?? "typescript",
  code: snippet?.code ?? "",
  project_id: snippet?.project_id ?? "",
  is_favorite: snippet?.is_favorite ?? false,
  tag_ids: snippet?.tags.map((tag) => tag.id) ?? [],
});

export const toPayload = (values: SnippetValues) => ({
  ...values,
  description: orNull(values.description),
  project_id: values.project_id || null,
});
