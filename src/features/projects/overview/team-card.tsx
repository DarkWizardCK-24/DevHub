import { Users } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import type { ProjectMember } from "@/lib/types";
import { memberName } from "../team/roles";
import { TeamAvatars } from "../team/team-avatars";
import { TabLink, type OpenTab } from "./tab-link";

const LISTED = 4;

export function TeamCard({ projectId, onTab }: { projectId: string; onTab: OpenTab }) {
  const { data: members = [] } = useApi<ProjectMember[]>(`/projects/${projectId}/members`);
  return (
    <Card>
      <CardHeader title="Who's working on it" icon={<Users />} action={<TabLink tab="team" onTab={onTab}>Team</TabLink>} />
      <div className="space-y-3 px-5 pb-5">
        {members.length === 0 ? (
          <p className="text-sm text-muted">No one assigned yet.</p>
        ) : (
          <>
            <TeamAvatars members={members} max={6} />
            <ul className="space-y-1.5 text-sm">
              {members.slice(0, LISTED).map((member) => (
                <li key={member.user_id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{memberName(member)}</span>
                  <span className="shrink-0 text-xs text-faint capitalize">{member.role}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Card>
  );
}
