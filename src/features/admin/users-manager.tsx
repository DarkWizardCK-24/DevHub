"use client";

import { useState } from "react";
import { QueryState } from "@/components/shared/query-state";
import { AddButton } from "@/components/ui/add-button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { refresh } from "@/hooks/use-api";
import { useConfirm } from "@/hooks/use-confirm";
import { api } from "@/lib/api/client";
import { useProfile } from "@/lib/auth/profile-context";
import type { Profile } from "@/lib/auth/types";
import { cn } from "@/lib/utils";
import { CreateUserForm } from "./components/create-user-form";
import { ResetPasswordForm } from "./components/reset-password-form";
import { UserRow } from "./components/user-row";
import { usePagedSearch } from "./use-paged-search";
import { toggleActive, toggleRole } from "./user-changes";

export function UsersManager() {
  const { profile: me } = useProfile();
  const { page, q, search, pagination } = usePagedSearch<Profile>("/admin/users");
  const [confirm, confirmDialog] = useConfirm();
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState<Profile | null>(null);
  const closeCreate = () => setCreating(false);
  const closeReset = () => setResetting(null);

  const askToChange = (user: Profile, { changes, ...wording }: ReturnType<typeof toggleRole>) =>
    confirm({
      ...wording,
      successMessage: `${wording.confirmLabel}: done for ${user.email}`,
      action: async () => {
        await api.patch(`/admin/users/${user.id}`, changes);
        await refresh("/admin");
      },
    });

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput {...search} placeholder="Search by name or email" className="w-full md:max-w-sm" />
        <AddButton onClick={() => setCreating(true)}>New user</AddButton>
      </div>

      <Card className="overflow-hidden">
        <QueryState
          query={page}
          errorTitle="Users didn't load"
          empty={page.data?.items.length === 0 && (
            <EmptyState title="No matching users" description={q ? `Nobody matches "${q}".` : "No users yet. Create the first account."} />
          )}
        >
          {({ items }) => (
            <ul className={cn("divide-y divide-line transition-opacity", page.isLoading && "opacity-60")}>
              {items.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  isMe={user.id === me.id}
                  onPassword={() => setResetting(user)}
                  onToggleRole={() => askToChange(user, toggleRole(user))}
                  onToggleActive={() => askToChange(user, toggleActive(user))}
                />
              ))}
            </ul>
          )}
        </QueryState>
        <Pagination {...pagination} />
      </Card>

      <Modal open={creating} onClose={closeCreate} title="Create user" description="Share the email and password with them. They sign in on the login page.">
        {creating && <CreateUserForm onClose={closeCreate} />}
      </Modal>
      <Modal open={resetting !== null} onClose={closeReset} title="Reset password" description={resetting?.email}>
        {resetting && <ResetPasswordForm user={resetting} onClose={closeReset} />}
      </Modal>
      {confirmDialog}
    </>
  );
}
