"use client";

import { KeyRound, LogOut } from "lucide-react";
import Link from "next/link";
import { RoleBadge } from "@/components/shared/role-badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { useHydrated } from "@/hooks/use-hydrated";
import { useSignOut } from "@/hooks/use-sign-out";
import { useProfile } from "@/lib/auth/profile-context";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AccountCard() {
  const { profile } = useProfile();
  const hydrated = useHydrated(); // the date follows the browser's language, which the server doesn't know
  const { signOut, signingOut } = useSignOut();

  return (
    <Card>
      <CardHeader title="Account" icon={<KeyRound />} />
      <dl className="divide-y divide-line px-5 text-sm">
        <div className="flex items-center justify-between py-3">
          <dt className="text-muted">Email</dt>
          <dd className="truncate pl-4 font-medium">{profile.email}</dd>
        </div>
        <div className="flex items-center justify-between py-3">
          <dt className="text-muted">Role</dt>
          <dd><RoleBadge role={profile.role} /></dd>
        </div>
        <div className="flex items-center justify-between py-3">
          <dt className="text-muted">Member since</dt>
          <dd className="font-medium">{hydrated && formatDate(profile.created_at, { dateStyle: "medium" })}</dd>
        </div>
      </dl>
      <div className="flex flex-col gap-2 p-5 pt-3 md:flex-row">
        <Link href="/reset-password" className={cn(buttonStyles({ variant: "secondary" }), "flex-1")}>
          Change password
        </Link>
        <Button variant="secondary" className="flex-1 text-coral" onClick={signOut} loading={signingOut}>
          <LogOut className="size-4" /> Sign out
        </Button>
      </div>
    </Card>
  );
}
