import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/lib/auth/types";

/** Workspace role of an account (not the role within a project). */
export function RoleBadge({ role }: { role: Profile["role"] }) {
  return role === "admin" ? <Badge tone="iris">Admin</Badge> : <Badge>User</Badge>;
}
