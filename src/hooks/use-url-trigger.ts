"use client";

import { useState } from "react";

/**
 * Runs `onChange` when a value that came from the URL (?new=1, ?task=…) changes while the
 * page is already open. Next keeps the page mounted in that case, so initial state isn't enough.
 */
export function useUrlTrigger<T>(value: T, onChange: (value: T) => void) {
  const [previous, setPrevious] = useState(value);
  if (value !== previous) {
    setPrevious(value);
    onChange(value);
  }
}
