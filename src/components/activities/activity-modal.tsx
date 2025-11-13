"use client";
import { createActivity } from "@/app/actions/activity";
import { Alert, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { FormDate, FormSelect, FormTextarea } from "@/lib/form-utils";
import { ActivityType } from "@/lib/types/prisma";
import { ActivityFormData, activitySchema } from "@/schemas/activity";
import { ActivityType as ActivityTypeEnum } from "@/types/enums/activity-type";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useForm } from "react-hook-form";

export default function ActivityModal({
  contactId,
  dealId,
}: Readonly<{ contactId?: number; dealId?: number }>) {
  const form = useForm<ActivityFormData>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      description: "",
      contactId,
      dealId,
      activityType: ActivityType.CALL,
      activityDate: new Date(),
    },
  });

  const onSubmit = async (data: ActivityFormData) => {
    const result = await createActivity(data);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    }
  };

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Add a Comment</AlertDialogTitle>
        <form id="activity-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-4">
              <FormSelect
                form={form}
                name="activityType"
                label="Activity Type*"
                options={Object.entries(ActivityTypeEnum).map(([key, value]) => ({
                  value: key,
                  label: String(value),
                }))}
                placeholder="Select activity type"
              />
              <div className="flex flex-col">
                <FormDate
                  form={form}
                  name="activityDate"
                  label="Activity Date*"
                  placeholder="Pick a date"
                />
              </div>
            </div>
            <FormTextarea
              form={form}
              name="description"
              label="Add a comment*"
              props={{
                placeholder: "Enter activity description",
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
      </AlertDialogHeader>
      <AlertDialogFooter>
        <Field orientation="horizontal">
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            type="submit"
            disabled={form.formState.isSubmitting}
            form="activity-form"
          >
            {form.formState.isSubmitting ? "Creating..." : "Create Activity"}
          </AlertDialogAction>
        </Field>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
