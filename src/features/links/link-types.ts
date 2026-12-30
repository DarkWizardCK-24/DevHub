import { BookOpen, Database, Flame, FlaskConical, GitBranch, Globe, Link2, MonitorPlay, PenTool, Triangle, Webhook, type LucideIcon } from "lucide-react";
import type { LinkType } from "@/lib/types";

export const LINK_ICON: Record<LinkType, LucideIcon> = {
  github: GitBranch,
  supabase: Database,
  firebase: Flame,
  vercel: Triangle,
  figma: PenTool,
  documentation: BookOpen,
  api: Webhook,
  demo: MonitorPlay,
  production: Globe,
  staging: FlaskConical,
  other: Link2,
};

const URL_RULES: [RegExp, LinkType][] = [
  [/github\.com|gitlab\.com|bitbucket\.org/, "github"],
  [/supabase\.(co|com)/, "supabase"],
  [/firebase|console\.cloud\.google/, "firebase"],
  [/vercel\.(com|app)/, "vercel"],
  [/figma\.com/, "figma"],
  [/docs?\.|readthedocs|\/docs/, "documentation"],
  [/staging|\.dev\.|preview/, "staging"],
  [/api\.|\/api/, "api"],
];

/** Guess the type from the URL so the form fills itself in. */
export const guessType = (url: string): LinkType | null => URL_RULES.find(([pattern]) => pattern.test(url))?.[1] ?? null;

export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
