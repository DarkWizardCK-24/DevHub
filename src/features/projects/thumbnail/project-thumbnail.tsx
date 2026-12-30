"use client";

import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { assignThumbnails, defaultSpec, getThumbnailsServerSnapshot, getThumbnailsSnapshot, subscribeThumbnails } from "./assignment";
import { ThumbnailArt } from "./thumbnail-art";

/** The saved (or, until saved, id-derived) thumbnail for one project. */
export function ProjectThumbnail({ projectId, className }: { projectId: string; className?: string }) {
  const saved = useSyncExternalStore(subscribeThumbnails, getThumbnailsSnapshot, getThumbnailsServerSnapshot);
  const spec = saved[projectId] ?? defaultSpec(projectId);
  return (
    <div aria-hidden className={cn("relative overflow-hidden", className)}>
      <ThumbnailArt spec={spec} />
    </div>
  );
}

/** Call once with the visible projects so each gets its own unique, permanent thumbnail. */
export function useAssignThumbnails(projects: ReadonlyArray<{ id: string; created_at: string }> | undefined) {
  useEffect(() => {
    if (projects?.length) assignThumbnails(projects);
  }, [projects]);
}
