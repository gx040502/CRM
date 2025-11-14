"use client";

import { Task, updateTask } from "@/app/actions/tasks";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { FormDate, FormInput, FormSelect, FormTextarea } from "@/lib/form-utils";
import { TaskFormData, taskSchema } from "@/schemas/task";
import { TaskStatus as TaskStatusEnum } from "@/types/enums/task-status";
import { zodResolver } from "@hookform/resolvers/zod";
import { DialogDescription } from "@radix-ui/react-dialog";
import { CircleAlert } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function TaskEditModal({
  task,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  task: Task;
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task.title,
      description: task.description || "",
      status: task.status,
      startDate: task.startDate,
      dueDate: task.dueDate,
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        title: task.title,
        description: task.description || "",
        status: task.status,
        startDate: task.startDate,
        dueDate: task.dueDate,
      });
    }
  }, [openEditModal, task, form]);

  const onSubmit = async (data: TaskFormData) => {
    const result = await updateTask(task.id, data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="task-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>
            Make changes to your task here. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormDate
              form={form}
              name="startDate"
              label="Start Date*"
              placeholder="Select a start date"
            />
            <FormDate
              form={form}
              name="dueDate"
              label="Due Date*"
              placeholder="Select a due date"
            />
            <FormInput
              form={form}
              name="title"
              label="Task Title*"
              props={{
                placeholder: "Enter task title",
              }}
            />
            <FormSelect
              form={form}
              name="status"
              label="Status*"
              options={Object.entries(TaskStatusEnum).map(([key, value]) => ({
                value: key,
                label: value,
              }))}
              placeholder="Select status"
            />
          </div>
          <FormTextarea
            form={form}
            name="description"
            label="Description"
            props={{
              placeholder: "Enter description here",
            }}
          />
          {form.formState.errors.root?.message && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>{form.formState.errors.root.message}</AlertTitle>
            </Alert>
          )}
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={form.formState.isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
            form="task-edit-form"
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
