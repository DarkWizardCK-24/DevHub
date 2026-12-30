"use client";

import { ShieldCheck, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { QueryState } from "@/components/shared/query-state";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { Modal } from "@/components/ui/modal";
import { runMutation } from "@/hooks/run-mutation";
import { refresh, useApi } from "@/hooks/use-api";
import { useConfirm } from "@/hooks/use-confirm";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { useProfile } from "@/lib/auth/profile-context";
import type { ProjectMember } from "@/lib/types";
import { AddMemberForm } from "./add-member-form";
import { MemberRow } from "./member-row";
import { memberName, type AssignableRole } from "./roles";

/** Who is working on the project. Everyone on it can see the team; admins manage it. */
export function ProjectTeam({ projectId }: { projectId: string }) {
  const { profile } = useProfile();
  const isAdmin = profile.role === "admin";
  const [adding, setAdding] = useState(false);
  const [confirm, confirmDialog] = useConfirm();
  const path = `/projects/${projectId}/members`;
  const team = useApi<ProjectMember[]>(path);
  const members = team.data ?? [];

  const changeRole = (member: ProjectMember, role: AssignableRole) =>
    runMutation(() => api.patch(`${path}/${member.user_id}`, { role }), {
      success: `Role updated for ${memberName(member)}`,
      failure: "Couldn't change the role",
      affects: AFFECTED_BY.member,
    });

  const remove = (member: ProjectMember) =>
    confirm({
      title: `Remove ${memberName(member)}?`,
      description: "They lose access to this project's tasks, notes, files, links and builds. Their own work stays.",
      confirmLabel: "Remove",
      successMessage: "Removed from the project",
      action: async () => {
        await api.delete(`${path}/${member.user_id}`);
        await refresh(...AFFECTED_BY.member);
      },
    });

  return (
    <>
      <Card>
        <CardHeader
          title="Team"
          icon={<Users />}
          action={isAdmin && <Button size="sm" onClick={() => setAdding(true)}><UserPlus className="size-3.5" /> Add member</Button>}
        />
        <QueryState
          query={team}
          errorTitle="Team didn't load"
          skeleton={<ListSkeleton rows={3} />}
          empty={members.length === 0 && <EmptyState title="No one here yet" description="Admins can add people to this project." />}
        >
          {() => (
            <ul className="divide-y divide-line px-5 pb-2">
              {members.map((member) => (
                <MemberRow key={member.user_id} member={member} canManage={isAdmin} onRole={(role) => changeRole(member, role)} onRemove={() => remove(member)} />
              ))}
            </ul>
          )}
        </QueryState>
      </Card>
      {!isAdmin && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-faint"><ShieldCheck className="size-3.5" /> Only admins can add or remove people.</p>
      )}
      <Modal open={adding} onClose={() => setAdding(false)} title="Add to project" description="Pick a user and the access they should have.">
        {adding && <AddMemberForm projectId={projectId} members={members} onClose={() => setAdding(false)} />}
      </Modal>
      {confirmDialog}
    </>
  );
}
