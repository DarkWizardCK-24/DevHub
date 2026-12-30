import type { ReactNode } from "react";
import { Button } from "./button";

/** Cancel and submit buttons at the end of a dialog form; stacked full-width on phones. */
export function FormActions({ onCancel, submitLabel, submitting, children }: { onCancel: () => void; submitLabel: string; submitting: boolean; children?: ReactNode }) {
  return (
    <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-end">
      {children}
      <Button variant="secondary" onClick={onCancel} className="h-12 sm:h-10">Cancel</Button>
      <Button type="submit" loading={submitting} className="h-12 sm:h-10">{submitLabel}</Button>
    </div>
  );
}
