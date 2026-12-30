"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme, type Theme } from "@/components/theme/use-theme";
import { Card, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Previews use fixed colors on purpose: each shows its own theme whichever one is on. */
const THEMES: { value: Theme; label: string; icon: LucideIcon; page: string; panel: string; text: string }[] = [
  { value: "light", label: "Light", icon: Sun, page: "bg-[#f2f4f9]", panel: "bg-white", text: "bg-[#e1e5ee]" },
  { value: "dark", label: "Dark", icon: Moon, page: "bg-[#0e131f]", panel: "bg-[#151b2a]", text: "bg-[#242c40]" },
];

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  return (
    <Card>
      <CardHeader title="Appearance" icon={<Monitor />} />
      <div className="grid grid-cols-2 gap-3 px-5 pb-5" role="radiogroup" aria-label="Theme">
        {THEMES.map(({ value, label, icon: Icon, page, panel, text }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={theme === value}
            onClick={() => setTheme(value)}
            className={cn(
              "overflow-hidden rounded-[var(--radius-control)] border-2 text-left transition-colors",
              theme === value ? "border-accent" : "border-line hover:border-line-strong",
            )}
          >
            <div className={cn("flex h-16 gap-1.5 p-2", page)}>
              <div className={cn("w-5 rounded", panel)} />
              <div className={cn("flex-1 space-y-1.5 rounded p-1.5", panel)}>
                <div className="h-1.5 w-2/3 rounded-full bg-[#ffaa33]" />
                <div className={cn("h-1.5 w-full rounded-full", text)} />
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 text-sm font-medium">
              <Icon className="size-4" /> {label}
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}
