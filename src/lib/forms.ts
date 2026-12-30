import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/api/client";

/**
 * Shows the API's per-field messages (422) next to their inputs.
 * Returns false when the error isn't about specific fields, so the caller can report it another way.
 */
export function showFieldErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): boolean {
  if (!(error instanceof ApiError)) return false;
  const fields = Object.entries(error.fieldErrors);
  fields.forEach(([field, message]) => setError(field as Path<T>, { message }));
  return fields.length > 0;
}

export const isConflict = (error: unknown): error is ApiError => error instanceof ApiError && error.status === 409;

/** Empty text inputs are stored as null. */
export const orNull = (value: string): string | null => value.trim() || null;
