"use client";

import { useState } from "react";
import { useDebouncedValue } from "./use-debounced-value";

/** A search box: `query` is what's typed, `q` is the trimmed, debounced text to send to the API. */
export function useSearchQuery(initial = "", delay?: number) {
  const [query, setQuery] = useState(initial);
  const q = useDebouncedValue(query.trim(), delay);
  return { query, setQuery, q };
}
