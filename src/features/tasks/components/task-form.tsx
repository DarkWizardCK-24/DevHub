"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { ProjectSelect } from "@/components/shared/project-select";
import { TagPicker } from "@/components/shared/tag-picker";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { SelectField } from "@/components/ui/select-field";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import { PRIORITY, TASK_STATUS, options } from "@/lib/constants";
import { showFieldErrors } from "@/lib/forms";
import { formatDate } from "@/lib/format";
import type { Task } from "@/lib/types";
import { taskSchema, toPayload, toValues, type TaskDefaults, type TaskInput, type TaskValues } from "../schema";

function TaskDates({ task }: { task: Task }) {
  return (
    <p className="text-xs text-faint">
      Created {formatDate(task.created_at, { dateStyle: "medium" })}
      {task.completed_at && ` · Completed ${formatDate(task.completed_at, { dateStyle: "medium" })}`}
    </p>
  );
}

export function TaskForm({ task, defaults, onClose, onDelete }: { task?: Task; defaults?: TaskDefaults; onClose: () => void; onDelete: (task: Task) => void }) {
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<TaskInput, unknown, TaskValues>({
    resolver: zodResolver(taskSchema),
    values: toValues(task, defaults),
  });

  const onSubmit = (values: TaskValues) =>
    runMutation(() => (task ? api.patch(`/tasks/${task.id}`, toPayload(values)) : api.post("/tasks", toPayload(values))), {
      success: task ? "Task saved" : "Task created",
      failure: task ? "Task not saved" : "Task not created",
      affects: AFFECTED_BY.task,
      onSuccess: onClose,
      onError: (error) => showFieldErrors(error, setError),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextField label="Title" autoFocus={!task} placeholder="What needs doing?" error={errors.title?.message} {...register("title")} />
      <TextAreaField label="Description" rows={4} placeholder="Details, acceptance criteria, links… (Markdown is fine)" error={errors.description?.message} {...register("description")} />
      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Status" options={options(TASK_STATUS)} {...register("status")} />
        <SelectField label="Priority" options={options(PRIORITY)} {...register("priority")} />
        <ProjectSelect className="col-span-2 sm:col-span-1" {...register("project_id")} />
        <TextField label="Due date" type="date" className="col-span-2 sm:col-span-1" error={errors.due_date?.message} {...register("due_date")} />
        <TextField label="Estimate (min)" type="number" inputMode="numeric" min={0} error={errors.estimated_minutes?.message} {...register("estimated_minutes")} />
        <TextField label="Actual (min)" type="number" inputMode="numeric" min={0} error={errors.actual_minutes?.message} {...register("actual_minutes")} />
      </div>
      <Controller control={control} name="tag_ids" render={({ field }) => <TagPicker value={field.value} onChange={field.onChange} />} />
      {task && <TaskDates task={task} />}
      <FormActions onCancel={onClose} submitting={isSubmitting} submitLabel={task ? "Save task" : "Create task"}>
        {task && (
          <Button variant="ghost" className="h-12 text-coral sm:mr-auto sm:h-10" onClick={() => onDelete(task)}>
            <Trash2 className="size-4" /> Delete
          </Button>
        )}
      </FormActions>
    </form>
  );
}
