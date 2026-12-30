import { z } from "zod";
import { PRIORITY, PROJECT_COLORS, PROJECT_STATUS, keysOf } from "@/lib/constants";
import { orNull } from "@/lib/forms";
import type { Project } from "@/lib/types";

const optionalUrl = z.union([z.literal(""), z.string().trim().url("Enter a full URL starting with https://")]);

export const projectSchema = z
  .object({
    name: z.string().trim().min(1, "Give the project a name").max(120),
    description: z.string().max(5000),
    status: z.enum(keysOf(PROJECT_STATUS)),
    priority: z.enum(keysOf(PRIORITY)),
    category: z.string().trim().max(60),
    technologies: z.array(z.string()).max(30, "Up to 30 technologies"),
    github_url: optionalUrl,
    live_url: optionalUrl,
    color: z.string(),
    start_date: z.string(),
    target_date: z.string(),
    progress: z.number().min(0).max(100),
    is_pinned: z.boolean(),
  })
  .refine((values) => !values.start_date || !values.target_date || values.target_date >= values.start_date, {
    path: ["target_date"],
    message: "Must be on or after the start date",
  });
export type ProjectValues = z.infer<typeof projectSchema>;

export const toValues = (project?: Project): ProjectValues => ({
  name: project?.name ?? "",
  description: project?.description ?? "",
  status: project?.status ?? "planning",
  priority: project?.priority ?? "medium",
  category: project?.category ?? "",
  technologies: project?.technologies ?? [],
  github_url: project?.github_url ?? "",
  live_url: project?.live_url ?? "",
  color: project?.color ?? PROJECT_COLORS[0],
  start_date: project?.start_date ?? "",
  target_date: project?.target_date ?? "",
  progress: project?.progress ?? 0,
  is_pinned: project?.is_pinned ?? false,
});

export const toPayload = (values: ProjectValues) => ({
  ...values,
  description: orNull(values.description),
  category: orNull(values.category),
  github_url: orNull(values.github_url),
  live_url: orNull(values.live_url),
  start_date: orNull(values.start_date),
  target_date: orNull(values.target_date),
});
