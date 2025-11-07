"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldSeparator, FieldSet } from "@/components/ui/field";
import { FormInput, FormSelect, FormTextarea } from "@/lib/form-utils";
import { OCRStatus } from "@/types/enums/ocr-status";
import { TaskStatus } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useCallback, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { TaskFormData, taskSchema} from "@/schemas/task";
import { createTask } from "@/app/actions/task";

export default function TaskNew( { user } : Readonly<{ user: any }> ) {
  const [isPending, startTransition] = useTransition();
  const [preview, setPreview] = useState<string | null>(null);

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: TaskStatus.NOT_STARTED,
      startDate: "",
      dueDate: "",
      userId: user.id,
    },
  });

  const onSubmit = (data: TaskFormData) =>
    startTransition(async () => {
      await createTask(data);
    });

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldSet>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormInput
                  form={form}
                  name="startDate"
                  label="Start Date*"
                  props={{ type: "date" }}
                />
                <FormInput
                  form={form}
                  name="dueDate"
                  label="Due Date*"
                  props={{ type: "date" }}
                />
                <FormInput
                  form={form}
                  name="title"
                  label="Task Title*"
                />
                  <FormSelect
                  form={form}
                  name="status"
                  label="Status*"
                  options={Object.values(TaskStatus)}
                  placeholder="Select status"
                />
              </div>
                <FormTextarea
                  form={form}
                  name="description"
                  label="Description*"
                  props={{
                  placeholder: "Enter description here",
                }}
                />
              <div className="mt-4 flex gap-3">
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Task"}
                </Button>
                <Button asChild variant="outline" disabled={isPending}>
                  <Link href="/task">Cancel</Link>
                </Button>
              </div>
            </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

               
