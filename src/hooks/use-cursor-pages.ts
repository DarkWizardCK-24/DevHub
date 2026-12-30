"use client";

import useSWRInfinite from "swr/infinite";
import { api } from "@/lib/api/client";
import type { RequestOptions } from "@/lib/api/core";

interface CursorPage {
  items: unknown[];
  next_before_id: number | null;
}

/** "Load older" lists: each page asks for entries before the previous page's last id. */
export function useCursorPages<P extends CursorPage>(path: string, query: NonNullable<RequestOptions["query"]>) {
  const { data: pages, error, size, setSize, isLoading, isValidating, mutate } = useSWRInfinite<P, Error>(
    (_index: number, previous: P | null) => {
      if (previous?.next_before_id === null) return null;
      return [path, { ...query, before_id: previous?.next_before_id }];
    },
    ([url, params]: [string, RequestOptions["query"]]) => api.get<P>(url, params),
    { keepPreviousData: true },
  );

  return {
    /** Every loaded page; undefined until the first one arrives. */
    data: pages,
    items: (pages?.flatMap((page) => page.items) ?? []) as P["items"],
    error,
    isLoading,
    isValidating,
    mutate,
    hasMore: pages ? pages.at(-1)?.next_before_id !== null : false,
    loadMore: () => setSize(size + 1),
    loadingMore: isValidating && size > (pages?.length ?? 0),
  };
}
