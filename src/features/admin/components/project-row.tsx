import { ExternalLink, Trash2 } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { MetaBadge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { PROJECT_STATUS } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import type { AdminProject } from "@/lib/types";

function ContentCounts({ project }: { project: AdminProject }) {
  const counts = [
    `${project.tasks} tasks`,
    `${project.notes} notes`,
    `${project.files} files`,
    `${project.links} links`,
    `${project.credentials} creds`,
    `${project.builds} builds`,
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
      <MetaBadge meta={PROJECT_STATUS[project.status]} />
      <Link href={`/projects/${project.id}?tab=team`} className="font-medium text-accent hover:underline">
        {project.members} {project.members === 1 ? "member" : "members"}
      </Link>
      {counts.map((count) => <Fragment key={count}><span>·</span><span>{count}</span></Fragment>)}
    </div>
  );
}

export function ProjectRow({ project, onDelete }: { project: AdminProject; onDelete: () => void }) {
  const href = `/projects/${project.id}`;
  return (
    <li className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl text-sm font-medium text-white" style={{ backgroundColor: project.color }}>
          {project.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <Link href={href} className="block truncate text-sm font-medium hover:text-accent">{project.name}</Link>
          <p className="truncate text-xs text-muted">{project.owner_name || project.owner_email} · updated {timeAgo(project.updated_at)}</p>
        </div>
      </div>
      <ContentCounts project={project} />
      <div className="flex gap-1.5 md:ml-2">
        <Link href={href} className={buttonStyles({ variant: "secondary", size: "sm" })}><ExternalLink className="size-3.5" /> Open</Link>
        <Button size="sm" variant="secondary" onClick={onDelete} className="text-coral"><Trash2 className="size-3.5" /> Delete</Button>
      </div>
    </li>
  );
}
