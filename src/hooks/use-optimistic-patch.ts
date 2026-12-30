"use client";

import type { KeyedMutator } from "swr";
import { api } from "@/lib/api/client";
import type { Page } from "@/lib/types";

const replaceItem = <T extends { id: string }>(page: Page<T>, item: T): Page<T> => ({
  ...page,
  items: page.items.map((current) => (current.id === item.id ? item : current)),
});

/**
 * Edits one row of a loaded list: the screen changes immediately, the request runs in the
 * background, and on failure the list rolls back and the returned promise rejects.
 */
export function useOptimisticPatch<T extends { id: string }>(path: string, mutate: KeyedMutator<Page<T>>) {
  return (item: T, changes: Partial<T>) =>
    mutate(
      async (page) => {
        const saved = await api.patch<T>(`${path}/${item.id}`, changes);
        return page && replaceItem(page, saved);
      },
      {
        // Only rows of a rendered list can be edited, so the page is always loaded.
        optimisticData: (page) => replaceItem(page!, { ...item, ...changes }),
        rollbackOnError: true,
        revalidate: false,
      },
    );
}
