"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

/** Calls `onDismiss` on Escape or a press outside `ref` while `active` (menus, popovers). */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, onDismiss: () => void) {
  const onPointer = useEffectEvent((event: PointerEvent) => {
    if (!ref.current?.contains(event.target as Node)) onDismiss();
  });
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onDismiss();
  });

  useEffect(() => {
    if (!active) return;
    const handlePointer = (event: PointerEvent) => onPointer(event);
    const handleKey = (event: KeyboardEvent) => onKey(event);
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [active]);
}
