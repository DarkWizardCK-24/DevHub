import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  error: { role: "alert", className: "border-coral/30 bg-coral-soft text-coral" },
  success: { role: "status", className: "border-mint/30 bg-mint-soft text-mint" },
};

/** Message about the form as a whole, above its fields. */
export function FormAlert({ tone = "error", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  const { role, className } = TONES[tone];
  return <div role={role} className={cn("rounded-[var(--radius-control)] border px-3.5 py-3 text-sm", className)}>{children}</div>;
}
