"use client";

import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { useSearchQuery } from "@/hooks/use-search-query";
import type { Page } from "@/lib/types";

const PAGE_SIZE = 20;

/** A searchable admin list, one page at a time. */
export function usePagedSearch<T>(path: string) {
  const { query, setQuery, q } = useSearchQuery();
  const [offset, setOffset] = useState(0);
  const page = useApi<Page<T>>(path, { q, limit: PAGE_SIZE, offset });

  return {
    page,
    q,
    search: {
      value: query,
      onValueChange: (value: string) => {
        setQuery(value);
        setOffset(0); // a new search starts from the first page
      },
    },
    pagination: { offset, pageSize: PAGE_SIZE, total: page.data?.total ?? 0, onChange: setOffset },
  };
}
