import { Crown, Trash2 } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge, MetaBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { timeAgo } from "@/lib/format";
import type { ProjectMember } from "@/lib/types";
import { MEMBER_ROLE, ROLE_OPTIONS, memberName, type AssignableRole } from "./roles";

interface MemberRowProps {
  member: ProjectMember;
  canManage: boolean;
  onRole: (role: AssignableRole) => void;
  onRemove: () => void;
}

export function MemberRow({ member, canManage, onRole, onRemove }: MemberRowProps) {
  const name = memberName(member);
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <UserAvatar name={name} src={member.avatar_url} className="size-10" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-sm font-medium">
          {name}
          {member.role === "owner" && <Crown className="size-3.5 text-amber" aria-label="Owner" />}
          {!member.is_active && <Badge>Deactivated</Badge>}
        </p>
        <p className="truncate text-xs text-muted">{member.email} · joined {timeAgo(member.joined_at)}</p>
      </div>
      {canManage && member.role !== "owner" ? (
        <>
          <SelectField aria-label={`Role for ${name}`} value={member.role} onChange={(event) => onRole(event.target.value as AssignableRole)} options={ROLE_OPTIONS} className="w-52" />
          <Button variant="ghost" size="icon" aria-label={`Remove ${name} from project`} className="text-coral" onClick={onRemove}>
            <Trash2 className="size-4" />
          </Button>
        </>
      ) : (
        <MetaBadge meta={MEMBER_ROLE[member.role]} />
      )}
    </li>
  );
}
