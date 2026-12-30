import { UserAvatar } from "@/components/shared/user-avatar";
import type { ProjectMember } from "@/lib/types";
import { memberName } from "./roles";

/** Compact stack of the first few members. */
export function TeamAvatars({ members, max = 5 }: { members: ProjectMember[]; max?: number }) {
  const hidden = members.length - max;
  return (
    <div className="flex -space-x-2">
      {members.slice(0, max).map((member) => (
        <UserAvatar key={member.user_id} name={memberName(member)} src={member.avatar_url} className="size-8 text-[11px] ring-2 ring-surface" />
      ))}
      {hidden > 0 && <span className="grid size-8 place-items-center rounded-full bg-raised text-[11px] font-medium text-muted ring-2 ring-surface">+{hidden}</span>}
    </div>
  );
}
