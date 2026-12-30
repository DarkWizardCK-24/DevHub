"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useUrlTrigger } from "./use-url-trigger";

/**
 * State for a "create or edit" dialog on a list page. `openNew` comes from the
 * URL (?new=1, used by the quick-create menu); closing removes it again.
 */
export function useItemDialog<T>(openNew = false) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<{ item?: T } | null>(openNew ? {} : null);
  useUrlTrigger(openNew, (requested) => {
    if (requested) setState({});
  });

  const close = useCallback(() => {
    setState(null);
    if (openNew) router.replace(pathname);
  }, [openNew, pathname, router]);

  return {
    isOpen: state !== null,
    /** The item being edited; undefined while creating. */
    item: state?.item,
    create: () => setState({}),
    edit: (item: T) => setState({ item }),
    close,
  };
}
