import { LANGUAGES } from "@/lib/constants";
import type { Language } from "@/lib/types";

export function LanguageDot({ language }: { language: Language }) {
  const { label, color } = LANGUAGES[language];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
      <span className="size-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {label}
    </span>
  );
}
