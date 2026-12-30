import { CodeXml, FileText, KeyRound, Link2, Sparkles } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const TOOLS = [
  { label: "Code Snippets", description: "Reusable algorithms & patterns", href: "/snippets", icon: CodeXml, tone: "text-mint bg-mint-soft border-mint/20" },
  { label: "Secrets Vault", description: "Encrypted API keys & credentials", href: "/vault", icon: KeyRound, tone: "text-coral bg-coral-soft border-coral/20" },
  { label: "Bookmarks & Links", description: "Important repos & docs", href: "/links", icon: Link2, tone: "text-sky bg-sky-soft border-sky/20" },
  { label: "Architecture Notes", description: "Markdown specifications", href: "/notes", icon: FileText, tone: "text-iris bg-iris-soft border-iris/20" },
];

export function QuickToolsWidget() {
  return (
    <Card>
      <CardHeader title="Workspace Tools" icon={<Sparkles />} />
      <div className="grid grid-cols-2 gap-2 p-3 pt-0">
        {TOOLS.map(({ label, description, href, icon: Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col gap-1 rounded-xl border border-line/60 bg-surface-2/40 p-2.5 transition-all duration-200 hover:border-line-strong hover:bg-surface-2"
          >
            <div className="flex items-center gap-2">
              <span className={cn("grid size-6 place-items-center rounded-md border text-xs", tone)}><Icon className="size-3.5" /></span>
              <span className="truncate text-xs font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">{label}</span>
            </div>
            <span className="line-clamp-1 text-[11px] text-muted">{description}</span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
