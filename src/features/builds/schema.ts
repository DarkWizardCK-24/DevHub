import { z } from "zod";
import { BUILD_STATUS, PLATFORM, keysOf } from "@/lib/constants";
import { orNull } from "@/lib/forms";
import type { Build } from "@/lib/types";

export const buildSchema = z.object({
  project_id: z.string().min(1, "Choose a project"),
  platform: z.enum(keysOf(PLATFORM)),
  version: z.string().trim().min(1, "Version is required").max(50),
  build_number: z.union([z.literal(""), z.coerce.number().int().min(0)]),
  branch: z.string().trim().max(255),
  commit_sha: z.union([z.literal(""), z.string().trim().regex(/^[0-9a-fA-F]{7,40}$/, "7 to 40 hex characters")]),
  status: z.enum(keysOf(BUILD_STATUS)),
  release_notes: z.string().max(20000),
});
export type BuildInput = z.input<typeof buildSchema>;
export type BuildValues = z.output<typeof buildSchema>;

export const toValues = (build?: Build, projectId = ""): BuildInput => ({
  project_id: build?.project_id ?? projectId,
  platform: build?.platform ?? "android",
  version: build?.version ?? "",
  build_number: build?.build_number ?? "",
  branch: build?.branch ?? "",
  commit_sha: build?.commit_sha ?? "",
  status: build?.status ?? "building",
  release_notes: build?.release_notes ?? "",
});

/** Everything except the project, which can't change once a build is recorded. */
export const toChanges = ({ platform, version, status, ...values }: BuildValues) => ({
  platform,
  version,
  status,
  build_number: values.build_number === "" ? null : values.build_number,
  branch: orNull(values.branch),
  commit_sha: orNull(values.commit_sha),
  release_notes: orNull(values.release_notes),
});
