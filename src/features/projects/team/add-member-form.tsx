"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";
import { QueryState } from "@/components/shared/query-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { SearchInput } from "@/components/ui/search-input";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { useApi } from "@/hooks/use-api";
import { useSearchQuery } from "@/hooks/use-search-query";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import type { Profile } from "@/lib/auth/types";
import type { Page, ProjectMember } from "@/lib/types";
import { ROLE_OPTIONS, memberName, type AssignableRole } from "./roles";

/** Pick a user who isn't on the project yet. Only admins can load the user list. */
export function AddMemberForm({ projectId, members, onClose }: { projectId: string; members: ProjectMember[]; onClose: () => void }) {
  const { query, setQuery, q } = useSearchQuery();
  const [role, setRole] = useState<AssignableRole>("editor");
  const [addingId, setAddingId] = useState<string | null>(null);
  const users = useApi<Page<Profile>>("/admin/users", { q, limit: 50 });
  const memberIds = new Set(members.map((member) => member.user_id));
  const candidates = (users.data?.items ?? []).filter((user) => user.is_active && !memberIds.has(user.id));

  async function add(user: Profile) {
    setAddingId(user.id);
    await runMutation(() => api.post(`/projects/${projectId}/members`, { user_id: user.id, role }), {
      success: `${memberName(user)} added to the project`,
      failure: "Couldn't add that user",
      affects: AFFECTED_BY.member,
      onSuccess: onClose,
    });
    setAddingId(null);
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <SearchInput value={query} onValueChange={setQuery} placeholder="Search by name or email" className="flex-1" />
        <SelectField aria-label="Role" value={role} onChange={(event) => setRole(event.target.value as AssignableRole)} options={ROLE_OPTIONS} className="w-52" />
      </div>
      <QueryState
        query={users}
        errorTitle="Users didn't load"
        skeleton={<ListSkeleton rows={3} />}
        empty={candidates.length === 0 && <p className="py-6 text-center text-sm text-muted">{q ? "No matching users." : "Everyone is already on this project."}</p>}
      >
        {() => (
          <ul className="max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line">
            {candidates.map((user) => (
              <li key={user.id} className="flex items-center gap-3 px-3 py-2.5">
                <UserAvatar name={memberName(user)} src={user.avatar_url} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{memberName(user)}</p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
                <Button size="sm" loading={addingId === user.id} disabled={addingId !== null} onClick={() => add(user)}>
                  <UserPlus className="size-3.5" /> Add
                </Button>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  );
}
