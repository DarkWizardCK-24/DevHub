"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useUrlTrigger } from "@/hooks/use-url-trigger";
import type { Task } from "@/lib/types";
import type { TaskDefaults } from "./schema";

type DialogState = { taskId: string } | { defaults: TaskDefaults } | null;

interface TaskDialogOptions {
  tasks: Task[];
  projectId?: string;
  /** From the URL (?new=1). */
  openNew: boolean;
  /** From the URL (?task=…). */
  openTaskId?: string;
}

/** Which task the form is open for. Unlike useItemDialog, it can start from a link to one task and take defaults for a new one. */
export function useTaskDialog({ tasks, projectId, openNew, openTaskId }: TaskDialogOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const fromUrl = (): DialogState => (openTaskId ? { taskId: openTaskId } : openNew ? { defaults: { projectId } } : null);
  const [state, setState] = useState<DialogState>(fromUrl);
  useUrlTrigger(openTaskId ?? openNew, (requested) => {
    if (requested) setState(fromUrl());
  });

  const task = state && "taskId" in state ? tasks.find((item) => item.id === state.taskId) : undefined;
  const defaults = state && "defaults" in state ? state.defaults : undefined;

  return {
    /** Stays closed until a linked task has loaded. */
    isOpen: Boolean(task ?? defaults),
    task,
    defaults,
    edit: (item: Task) => setState({ taskId: item.id }),
    create: (overrides: TaskDefaults = {}) => setState({ defaults: { projectId, ...overrides } }),
    close: () => {
      setState(null);
      if (openNew || openTaskId) router.replace(pathname);
    },
  };
}
