"use client";

import type { ReactNode } from "react";
import { api } from "@/lib/api/client";
import { refresh } from "./use-api";
import { useConfirm } from "./use-confirm";

interface DeleteRequest {
  id: string;
  /** What the user is about to lose. */
  description: string;
  /** Runs as soon as the item is gone, before lists are refetched. */
  onDeleted?: () => void;
}

/** "Delete this link?" confirmation for one kind of item: asks, deletes `${path}/${id}`, refetches. */
export function useConfirmDelete({ noun, path, affects }: { noun: string; path: string; affects: readonly string[] }): [(request: DeleteRequest) => void, ReactNode] {
  const [confirm, dialog] = useConfirm();

  const askToDelete = ({ id, description, onDeleted }: DeleteRequest) =>
    confirm({
      title: `Delete this ${noun}?`,
      description,
      confirmLabel: `Delete ${noun}`,
      successMessage: `${noun[0].toUpperCase()}${noun.slice(1)} deleted`,
      action: async () => {
        await api.delete(`${path}/${id}`);
        onDeleted?.();
        await refresh(...affects);
      },
    });

  return [askToDelete, dialog];
}
