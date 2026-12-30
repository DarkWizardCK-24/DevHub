import { z } from "zod";
import { LINK_TYPE, keysOf } from "@/lib/constants";
import { orNull } from "@/lib/forms";
import type { LinkItem } from "@/lib/types";

export const linkSchema = z.object({
  name: z.string().trim().min(1, "Give the link a name").max(120),
  url: z.string().trim().url("Enter a full URL starting with https://").refine((url) => /^https?:\/\//i.test(url), "Only http(s) links"),
  type: z.enum(keysOf(LINK_TYPE)),
  description: z.string().max(1000),
  project_id: z.string(),
  is_pinned: z.boolean(),
});
export type LinkValues = z.infer<typeof linkSchema>;

export const toValues = (link?: LinkItem, projectId = ""): LinkValues => ({
  name: link?.name ?? "",
  url: link?.url ?? "",
  type: link?.type ?? "other",
  description: link?.description ?? "",
  project_id: link?.project_id ?? projectId,
  is_pinned: link?.is_pinned ?? false,
});

export const toPayload = (values: LinkValues) => ({
  ...values,
  description: orNull(values.description),
  project_id: values.project_id || null,
});
