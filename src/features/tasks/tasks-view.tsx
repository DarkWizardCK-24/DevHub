"use client";

import { useState } from "react";
import { BoardIllustration } from "@/components/illustrations";
import { useProjectOptions } from "@/components/shared/project-select";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { AddButton } from "@/components/ui/add-button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { SelectField } from "@/components/ui/select-field";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { useSearchQuery } from "@/hooks/use-search-query";
import { AFFECTED_BY } from "@/lib/api/affected";
import { PRIORITY, options } from "@/lib/constants";
import type { Page, Priority, Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TaskBoard } from "./components/task-board";
import { TaskCalendar } from "./components/task-calendar";
import { TaskForm } from "./components/task-form";
import { TaskList } from "./components/task-list";
import { TaskTimeline } from "./components/task-timeline";
import { TaskViewTabs, type TaskViewMode } from "./components/task-view-tabs";
import { useTaskDialog } from "./use-task-dialog";
import { useTaskMutations } from "./use-task-mutations";

interface TasksViewProps {
  projectId?: string;
  projectDates?: { start: string | null; target: string | null };
  openNew?: boolean;
  openTaskId?: string;
}

/**
 * Tasks page, also embedded in a project's Tasks tab (pass `projectId`).
 * `openTaskId` / `openNew` come from the URL so search results and the
 * quick-create menu can link straight to a task.
 */
export function TasksView({ projectId, projectDates, openNew = false, openTaskId }: TasksViewProps) {
  const embedded = Boolean(projectId);
  const [view, setView] = useState<TaskViewMode>("list");
  const { query, setQuery, q } = useSearchQuery();
  const [projectFilter, setProjectFilter] = useState("");
  const [priority, setPriority] = useState<"" | Priority>("");
  const projectOptions = useProjectOptions();

  const page = useApi<Page<Task>>("/tasks", { project_id: projectId ?? projectFilter, priority, q, limit: 500 });
  const tasks = page.data?.items ?? [];
  const doneCount = tasks.filter((task) => task.status === "done").length;
  const filtered = Boolean(q || priority || projectFilter);

  const { toggleDone, move } = useTaskMutations(page.mutate);
  const dialog = useTaskDialog({ tasks, projectId, openNew, openTaskId });
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "task", path: "/tasks", affects: AFFECTED_BY.task });

  const renderTasks = ({ items }: Page<Task>) => {
    const shared = { tasks: items, onOpen: dialog.edit, showProject: !embedded };
    switch (view) {
      case "board":
        return <TaskBoard {...shared} onToggle={toggleDone} onMove={move} onAdd={(status) => dialog.create({ status })} />;
      case "timeline":
        return <TaskTimeline {...shared} rangeStart={projectDates?.start} rangeEnd={projectDates?.target} />;
      case "calendar":
        return <TaskCalendar tasks={items} onOpen={dialog.edit} onToggle={toggleDone} onAdd={(dueDate) => dialog.create({ dueDate })} />;
      case "list":
        return <TaskList {...shared} onToggle={toggleDone} />;
    }
  };

  return (
    <>
      {!embedded && (
        <PageHeader
          title="Tasks"
          description={page.data ? `${tasks.length - doneCount} open, ${doneCount} done` : "Plan work as a list, a board, a timeline or a calendar."}
          actions={<AddButton onClick={() => dialog.create()} className="w-full md:w-auto">New task</AddButton>}
        />
      )}

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <TaskViewTabs value={view} onChange={setView} />
        <div className="grid flex-1 grid-cols-2 gap-2 md:flex md:justify-end">
          {!embedded && (
            <SelectField aria-label="Filter by project" placeholder="All projects" value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)} options={projectOptions.map(({ id, name }) => ({ value: id, label: name }))} className="md:w-44" />
          )}
          <SelectField aria-label="Filter by priority" placeholder="Any priority" value={priority} onChange={(event) => setPriority(event.target.value as "" | Priority)} options={options(PRIORITY)} className={cn("md:w-36", embedded && "col-span-2")} />
          <SearchInput value={query} onValueChange={setQuery} placeholder="Search tasks" className="col-span-2 md:w-56" />
        </div>
        {embedded && <AddButton onClick={() => dialog.create()} className="md:ml-2">New task</AddButton>}
      </div>

      <QueryState
        query={page}
        errorTitle="Tasks didn't load"
        skeleton={<Card><ListSkeleton rows={6} /></Card>}
        framed
        empty={page.data && tasks.length === 0 && view === "list" && (
          <EmptyState
            illustration={<BoardIllustration />}
            title={filtered ? "No matching tasks" : "No tasks yet"}
            description={filtered ? "Try clearing a filter." : "Capture what needs doing, then work through it on the board."}
            action={!filtered && <AddButton onClick={() => dialog.create()}>New task</AddButton>}
          />
        )}
      >
        {renderTasks}
      </QueryState>

      <Modal open={dialog.isOpen} onClose={dialog.close} title={dialog.task ? "Edit task" : "New task"} className="md:max-w-xl">
        {dialog.isOpen && (
          <TaskForm
            task={dialog.task}
            defaults={dialog.defaults}
            onClose={dialog.close}
            onDelete={(task) => askToDelete({ id: task.id, description: `"${task.title}" will be removed permanently.`, onDeleted: dialog.close })}
          />
        )}
      </Modal>
      {deleteDialog}
    </>
  );
}
