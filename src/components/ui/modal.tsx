"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@/hooks/use-hydrated";
import { useIsDesktop } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

/**
 * One modal primitive, two presentations:
 *  - mobile: a bottom sheet that slides up and can be dragged down to close
 *  - desktop: a centered dialog that scales in
 * Closes on backdrop click and Escape; locks page scroll; moves focus inside.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  const hydrated = useHydrated();
  const isDesktop = useIsDesktop();
  const panelRef = useRef<HTMLDivElement>(null);

  // Effect events keep the effect below tied to `open` alone. Otherwise a parent
  // re-render (new `onClose`) would re-run it and pull focus out of the field being typed in.
  const close = useEffectEvent(onClose);
  const focusPanel = useEffectEvent(() => {
    const panel = panelRef.current;
    // Desktop keeps an autofocused field; on phones that would pop up the keyboard.
    if (isDesktop && panel?.contains(document.activeElement)) return;
    panel?.focus();
  });

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    // Keyboard and screen-reader users must land inside the dialog.
    requestAnimationFrame(() => focusPanel());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  // The server can't render a portal, so a dialog that starts open (?new=1) waits for hydration.
  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
          <motion.div
            className="absolute inset-0 bg-[#0a0b14]/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={cn(
              "relative w-full border-line bg-surface shadow-pop outline-none",
              "rounded-t-[var(--radius-sheet)] border-t pb-safe md:max-w-md md:rounded-[var(--radius-sheet)] md:border md:pb-0",
              className,
            )}
            initial={isDesktop ? { opacity: 0, scale: 0.96, y: 8 } : { y: "100%" }}
            animate={isDesktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={isDesktop ? { opacity: 0, scale: 0.96, y: 8 } : { y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 400 }}
            drag={isDesktop ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) onClose();
            }}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line-strong md:hidden" aria-hidden />
            <div className="flex items-start justify-between gap-4 px-5 pt-3 md:pt-5">
              <div>
                <h2 className="font-sans text-base font-semibold tracking-tight text-ink">{title}</h2>
                {description && <p className="mt-1 text-xs text-muted">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 hidden size-9 shrink-0 place-items-center rounded-full text-faint hover:bg-raised hover:text-ink md:grid"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="max-h-[75dvh] overflow-y-auto px-5 pt-4 pb-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
