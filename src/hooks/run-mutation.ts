"use client";

import { toast } from "sonner";
import { refresh } from "./use-api";
import { errorMessage } from "@/lib/api/client";

interface MutationOptions<T> {
  /** Toast shown when it works. */
  success?: string;
  /** Toast title when it fails; the API's message goes underneath. */
  failure: string;
  /** Cached requests to refetch, usually one of AFFECTED_BY. */
  affects?: readonly string[];
  /** Runs last, once the refetch is done (close the form, navigate…). */
  onSuccess?: (result: T) => void;
  /** Return true when the error was already shown, e.g. next to a field. */
  onError?: (error: unknown) => boolean;
}

/** Runs one change against the API with the feedback every screen gives: toast, refetch, or an error toast. */
export async function runMutation<T>(action: () => Promise<T>, { success, failure, affects, onSuccess, onError }: MutationOptions<T>): Promise<void> {
  let result: T;
  try {
    result = await action();
  } catch (error) {
    if (!onError?.(error)) toast.error(failure, { description: errorMessage(error) });
    return;
  }
  if (success) toast.success(success);
  if (affects) await refresh(...affects);
  onSuccess?.(result);
}
