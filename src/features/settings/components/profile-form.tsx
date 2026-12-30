"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { TextAreaField, TextField } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { useHydrated } from "@/hooks/use-hydrated";
import { api } from "@/lib/api/client";
import { useProfile } from "@/lib/auth/profile-context";
import { displayName, type Profile } from "@/lib/auth/types";
import { orNull, showFieldErrors } from "@/lib/forms";

// Mirrors backend ProfileUpdate limits so users see errors before submitting.
const schema = z.object({
  full_name: z.string().trim().max(120, "Use 120 characters or fewer"),
  bio: z.string().trim().max(500, "Use 500 characters or fewer"),
  avatar_url: z.union([z.literal(""), z.string().trim().url("Enter a full URL starting with https://")]),
  timezone: z.string().min(1),
});
type Values = z.infer<typeof schema>;

const toValues = (profile: Profile): Values => ({
  full_name: profile.full_name ?? "",
  bio: profile.bio ?? "",
  avatar_url: profile.avatar_url ?? "",
  timezone: profile.timezone,
});

/** Every zone the browser knows. Its list can omit "UTC" (the profile default), so the current value is always included. */
function allTimeZones(current: string): string[] {
  const zones = Intl.supportedValuesOf("timeZone");
  return zones.includes(current) ? zones : [current, ...zones];
}

export function ProfileForm() {
  const router = useRouter();
  const { profile, setProfile } = useProfile();
  const hydrated = useHydrated(); // the server's list of zones differs from the browser's
  const timeZones = useMemo(() => {
    const zones = hydrated ? allTimeZones(profile.timezone) : [profile.timezone];
    return zones.map((zone) => ({ value: zone, label: zone.replaceAll("_", " ") }));
  }, [hydrated, profile.timezone]);
  const { register, control, handleSubmit, setError, reset, formState: { errors, isSubmitting, isDirty } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: toValues(profile),
  });

  const onSubmit = ({ full_name, bio, avatar_url, timezone }: Values) =>
    runMutation(() => api.patch<Profile>("/me", { full_name: orNull(full_name), bio: orNull(bio), avatar_url: orNull(avatar_url), timezone }), {
      success: "Profile saved",
      failure: "Profile not saved",
      onSuccess: (saved) => {
        setProfile(saved);
        reset(toValues(saved));
        router.refresh(); // re-render server components that show the name
      },
      onError: (error) => showFieldErrors(error, setError),
    });

  // useWatch (not watch) so React Compiler can still optimize this component.
  const [name, avatar] = useWatch({ control, name: ["full_name", "avatar_url"] });
  const previewName = name || displayName(profile);

  return (
    <Card>
      <CardHeader title="Profile" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 px-5 pb-5">
        <div className="flex items-center gap-4 rounded-[var(--radius-control)] bg-surface-2 p-3">
          <UserAvatar name={previewName} src={avatar || null} className="size-14 text-lg" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{previewName}</p>
            <p className="truncate text-sm text-muted">{profile.email}</p>
          </div>
        </div>
        <TextField label="Name" autoComplete="name" error={errors.full_name?.message} {...register("full_name")} />
        <TextField label="Avatar URL" type="url" placeholder="https://…" error={errors.avatar_url?.message} {...register("avatar_url")} />
        <TextAreaField label="Bio" rows={3} placeholder="What are you building?" error={errors.bio?.message} {...register("bio")} />
        <SelectField label="Time zone" options={timeZones} error={errors.timezone?.message} {...register("timezone")} />
        <div className="flex justify-end pt-1">
          <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="w-full md:w-auto">
            Save profile
          </Button>
        </div>
      </form>
    </Card>
  );
}
