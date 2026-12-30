import {
  CheckCircle2,
  CodeXml,
  FileText,
  FolderKanban,
  History,
  KeyRound,
  Link2,
  ListChecks,
  Package,
  Paperclip,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { ProjectBadge } from "@/components/shared/project-badge";
import { formatTime } from "@/lib/format";
import type { ActivityItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { activityHref, describeActivity } from "../describe";

type EntryIcon = { icon: LucideIcon; tone: string };

const ICONS: Record<string, EntryIcon> = {
  project: { icon: FolderKanban, tone: "bg-iris-soft text-iris" },
  task: { icon: ListChecks, tone: "bg-accent-soft text-accent" },
  note: { icon: FileText, tone: "bg-sky-soft text-sky" },
  snippet: { icon: CodeXml, tone: "bg-mint-soft text-mint" },
  file: { icon: Paperclip, tone: "bg-sky-soft text-sky" },
  link: { icon: Link2, tone: "bg-raised text-ink" },
  credential: { icon: KeyRound, tone: "bg-coral-soft text-coral" },
  build: { icon: Package, tone: "bg-accent-soft text-accent" },
  user: { icon: UserCog, tone: "bg-iris-soft text-iris" },
  member: { icon: Users, tone: "bg-iris-soft text-iris" },
  tag: { icon: History, tone: "bg-raised text-muted" },
};

const COMPLETED: EntryIcon = { icon: CheckCircle2, tone: "bg-mint-soft text-mint" };
const OTHER: EntryIcon = { icon: History, tone: "bg-raised text-muted" };

/** One line of an activity feed; links to the item while it still exists. */
export function ActivityEntry({ item, showProject = true }: { item: ActivityItem; showProject?: boolean }) {
  const { icon: Icon, tone } = item.action.endsWith(".completed") ? COMPLETED : (ICONS[item.entity_type] ?? OTHER);
  const href = activityHref(item);
  const text = describeActivity(item);
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone)}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        {href ? (
          <Link href={href} className="text-sm hover:text-accent">{text}</Link>
        ) : (
          <p className="text-sm">{text}</p>
        )}
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-faint">
          <time dateTime={item.created_at}>{formatTime(item.created_at)}</time>
          {item.actor_name && <span>{item.actor_name}</span>}
          {showProject && <ProjectBadge project={item.project} asLink={false} />}
        </div>
      </div>
    </li>
  );
}
