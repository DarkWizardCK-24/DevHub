"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { runMutation } from "@/hooks/run-mutation";
import { api, errorMessage } from "@/lib/api/client";
import type { Profile } from "@/lib/auth/types";
import { passwordSchema, type PasswordValues } from "../schema";

/** Sets a new password for someone else's account. */
export function ResetPasswordForm({ user, onClose }: { user: Profile; onClose: () => void }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "" },
  });

  const onSubmit = (values: PasswordValues) =>
    runMutation(() => api.post(`/admin/users/${user.id}/password`, values), {
      success: `Password updated for ${user.email}`,
      failure: "Password not updated",
      onSuccess: onClose,
      onError: (error) => {
        setError("password", { message: errorMessage(error) });
        return true;
      },
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextField label="New password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel="Update password" />
    </form>
  );
}
