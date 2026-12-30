import { Columns2, Eye, PenLine, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type EditorMode = "write" | "preview" | "split";

const MODES: { value: EditorMode; label: string; icon: LucideIcon; desktopOnly?: boolean }[] = [
  { value: "write", label: "Write", icon: PenLine },
  { value: "preview", label: "Preview", icon: Eye },
  { value: "split", label: "Split", icon: Columns2, desktopOnly: true },
];

export function EditorModeTabs({ value, onChange }: { value: EditorMode; onChange: (mode: EditorMode) => void }) {
  return (
    <div role="tablist" aria-label="Editor mode" className="flex rounded-[var(--radius-control)] border border-line bg-surface-2 p-1 sm:justify-self-end">
      {MODES.map(({ value: mode, label, icon: Icon, desktopOnly }) => (
        <button
          key={mode}
          type="button"
          role="tab"
          aria-selected={value === mode}
          onClick={() => onChange(mode)}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium",
            value === mode ? "bg-surface text-ink shadow-card" : "text-muted",
            desktopOnly && "hidden lg:flex",
          )}
        >
          <Icon className="size-4" /> {label}
        </button>
      ))}
    </div>
  );
}
