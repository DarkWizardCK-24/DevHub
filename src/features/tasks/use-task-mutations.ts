"use client";

import type { KeyedMutator } from "swr";
import { runMutation } from "@/hooks/run-mutation";
import { refresh } from "@/hooks/use-api";
import { useOptimisticPatch } from "@/hooks/use-optimistic-patch";
import type { Page, Task, TaskStatus } from "@/lib/types";

/** Quick task updates from the list and board: shown immediately, rolled back if the API refuses. */
export function useTaskMutations(mutate: KeyedMutator<Page<Task>>) {
  const patchTask = useOptimisticPatch("/tasks", mutate);

  const update = (task: Task, changes: Partial<Pick<Task, "status" | "position">>, success?: string) =>
    runMutation(() => patchTask(task, changes), {
      success,
      failure: "Task not updated",
      onSuccess: () => refresh("/dashboard", "/projects", "/activity"),
    });

  return {
    toggleDone: (task: Task) => (task.status === "done" ? update(task, { status: "todo" }, "Task reopened") : update(task, { status: "done" }, "Task completed")),
    move: (task: Task, status: TaskStatus, position: number) => update(task, { status, position }),
  };
}
