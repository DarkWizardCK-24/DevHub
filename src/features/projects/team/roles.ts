import type { LabelMeta } from "@/lib/constants";
import type { MemberRole } from "@/lib/types";

export const MEMBER_ROLE: Record<MemberRole, LabelMeta> = {
  owner: { label: "Owner", tone: "accent" },
  editor: { label: "Editor", tone: "sky" },
  viewer: { label: "Viewer", tone: "neutral" },
};

/** Roles an admin can give; the owner is whoever the project belongs to. */
export type AssignableRole = Exclude<MemberRole, "owner">;

export const ROLE_OPTIONS: { value: AssignableRole; label: string }[] = [
  { value: "editor", label: "Editor: can change content" },
  { value: "viewer", label: "Viewer: read only" },
];

export const memberName = ({ full_name, email }: { full_name: string | null; email: string }) => full_name || email;
