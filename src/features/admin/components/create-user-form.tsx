"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { api, errorMessage } from "@/lib/api/client";
import type { Profile } from "@/lib/auth/types";
import { orNull, showFieldErrors } from "@/lib/forms";
import { createUserSchema, type CreateUserValues } from "../schema";

const ROLES = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];

export function CreateUserForm({ onClose }: { onClose: () => void }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { full_name: "", email: "", password: "", role: "user" },
  });

  function showError(error: unknown) {
    // Anything not about a field is almost always the address: already registered or refused.
    if (!showFieldErrors(error, setError)) setError("email", { message: errorMessage(error) });
    return true;
  }

  const onSubmit = (values: CreateUserValues) =>
    runMutation(() => api.post<Profile>("/admin/users", { ...values, full_name: orNull(values.full_name) }), {
      success: `Account created. ${values.email} can sign in now.`,
      failure: "Account not created",
      affects: ["/admin"],
      onSuccess: onClose,
      onError: showError,
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextField label="Full name" autoComplete="off" error={errors.full_name?.message} {...register("full_name")} />
      <TextField label="Email" type="email" autoComplete="off" error={errors.email?.message} {...register("email")} />
      <TextField label="Temporary password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <SelectField label="Role" options={ROLES} {...register("role")} />
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel="Create account" />
    </form>
  );
}
