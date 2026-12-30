import type { ButtonVariant } from "@/components/ui/button";
import { displayName, type Profile } from "@/lib/auth/types";

/** One access change an admin can make, with the wording of its confirmation. */
interface UserChange {
  title: string;
  description: string;
  confirmLabel: string;
  variant: ButtonVariant;
  changes: Partial<Pick<Profile, "role" | "is_active">>;
}

export function toggleRole(user: Profile): UserChange {
  const name = displayName(user);
  return user.role === "admin"
    ? { title: `Remove admin access from ${name}?`, description: "They keep their account and data, but lose the admin panel.", confirmLabel: "Remove admin", variant: "danger", changes: { role: "user" } }
    : { title: `Make ${name} an admin?`, description: "Admins can manage every user and see system-wide stats.", confirmLabel: "Make admin", variant: "primary", changes: { role: "admin" } };
}

export function toggleActive(user: Profile): UserChange {
  const name = displayName(user);
  return user.is_active
    ? {
        title: `Deactivate ${name}?`,
        description: "They'll be blocked from the API immediately. Their data is kept, and you can reactivate them later.",
        confirmLabel: "Deactivate",
        variant: "danger",
        changes: { is_active: false },
      }
    : { title: `Reactivate ${name}?`, description: "They'll be able to sign in and use DevHub again.", confirmLabel: "Reactivate", variant: "primary", changes: { is_active: true } };
}
