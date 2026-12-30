import { KeyRound, ShieldCheck, ShieldOff, UserCheck, UserX } from "lucide-react";
import { RoleBadge } from "@/components/shared/role-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { displayName, type Profile } from "@/lib/auth/types";
import { formatDate } from "@/lib/format";

interface UserRowProps {
  user: Profile;
  /** The signed-in admin, who can't change their own role or access. */
  isMe: boolean;
  onPassword: () => void;
  onToggleRole: () => void;
  onToggleActive: () => void;
}

export function UserRow({ user, isMe, onPassword, onToggleRole, onToggleActive }: UserRowProps) {
  const isAdmin = user.role === "admin";
  return (
    <li className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <UserAvatar name={displayName(user)} src={user.avatar_url} className="size-10" />
        <div className="min-w-0">
          <p className="flex items-center gap-2 truncate text-sm font-semibold">
            {displayName(user)}
            {isMe && <span className="text-xs font-normal text-faint">(you)</span>}
          </p>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <RoleBadge role={user.role} />
        <Badge tone={user.is_active ? "mint" : "coral"} dot>{user.is_active ? "Active" : "Deactivated"}</Badge>
        <span className="hidden text-xs text-faint lg:inline">Joined {formatDate(user.created_at, { day: "numeric", month: "short", year: "numeric" })}</span>
        <div className="ml-auto flex gap-1.5 md:ml-2">
          <Button size="sm" variant="secondary" onClick={onPassword}><KeyRound className="size-3.5" /> Password</Button>
          <Button size="sm" variant="secondary" disabled={isMe} title={isMe ? "You can't change your own role" : undefined} onClick={onToggleRole}>
            {isAdmin ? <><ShieldOff className="size-3.5" /> Remove admin</> : <><ShieldCheck className="size-3.5" /> Make admin</>}
          </Button>
          <Button size="sm" variant="secondary" disabled={isMe} className={user.is_active ? "text-coral" : "text-mint"} onClick={onToggleActive}>
            {user.is_active ? <><UserX className="size-3.5" /> Deactivate</> : <><UserCheck className="size-3.5" /> Reactivate</>}
          </Button>
        </div>
      </div>
    </li>
  );
}
