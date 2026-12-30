"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Badge, MetaBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TASK_STATUS, TASK_STATUS_ORDER } from "@/lib/constants";
import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TaskRow } from "./task-row";

interface TaskListProps {
  tasks: Task[];
  onOpen: (task: Task) => void;
  onToggle: (task: Task) => void;
  showProject: boolean;
}

const OPEN_STATUSES = TASK_STATUS_ORDER.filter((status) => status !== "done");

/** Tasks grouped by status, with finished ones folded away at the end. */
export function TaskList({ tasks, onOpen, onToggle, showProject }: TaskListProps) {
  const [showDone, setShowDone] = useState(false);
  const done = tasks.filter((task) => task.status === "done");
  const rows = (items: Task[]) =>
    items.map((task) => <TaskRow key={task.id} task={task} onToggle={() => onToggle(task)} onOpen={() => onOpen(task)} showProject={showProject} />);

  return (
    <div className="space-y-4">
      {OPEN_STATUSES.map((status) => {
        const group = tasks.filter((task) => task.status === status);
        if (group.length === 0) return null;
        return (
          <Card key={status} className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
              <MetaBadge meta={TASK_STATUS[status]} dot />
              <span className="text-xs text-faint">{group.length}</span>
            </div>
            <ul className="divide-y divide-line">{rows(group)}</ul>
          </Card>
        );
      })}
      {done.length === tasks.length && <Card><p className="p-5 text-sm text-muted">All open tasks are done. 🎉</p></Card>}
      {done.length > 0 && (
        <Card className="overflow-hidden">
          <button type="button" onClick={() => setShowDone((shown) => !shown)} aria-expanded={showDone} className="flex w-full items-center gap-2 px-4 py-3 text-left">
            <Badge tone="mint" dot>Done</Badge>
            <span className="text-xs text-faint">{done.length}</span>
            <ChevronDown className={cn("ml-auto size-4 text-faint transition-transform", showDone && "rotate-180")} />
          </button>
          {showDone && <ul className="divide-y divide-line border-t border-line">{rows(done)}</ul>}
        </Card>
      )}
    </div>
  );
}
