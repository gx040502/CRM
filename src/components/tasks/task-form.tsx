"use client";

import { createTask } from "@/app/actions/tasks";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { FormDate, FormInput, FormSelect, FormTextarea } from "@/lib/form-utils";
import { TaskStatus } from "@/lib/types/prisma";
import { TaskFormData, taskSchema } from "@/schemas/task";
import { TaskStatus as TaskStatusEnum } from "@/types/enums/task-status";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";

export default function TaskForm() {
  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: TaskStatus.NOT_STARTED,
      startDate: undefined,
      dueDate: undefined,
    },
  });

  const onSubmit = async (data: TaskFormData) => {
    const result = await createTask(data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="task-form" onSubmit={form.handleSubmit(onSubmit)}>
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
                    placeholder: "Enter the title here",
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
                  placeholder: "Enter the description here",
                }}
              />
              {form.formState.errors.root?.message && (
                <Alert variant="destructive">
                  <CircleAlert />
                  <AlertTitle>{form.formState.errors.root.message}</AlertTitle>
                </Alert>
              )}
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button asChild variant="outline" disabled={form.formState.isSubmitting}>
              <Link href="/tasks">Cancel</Link>
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting} form="task-form">
              {form.formState.isSubmitting ? "Creating..." : "Create Task"}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
