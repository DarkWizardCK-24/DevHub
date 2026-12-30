import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const CheckboxField = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string }>(
  function CheckboxField({ label, className, ...props }, ref) {
    return (
      <label className={cn("flex items-center gap-2.5 text-sm", className)}>
        <input ref={ref} type="checkbox" className="size-4 accent-[var(--accent)]" {...props} /> {label}
      </label>
    );
  },
);
