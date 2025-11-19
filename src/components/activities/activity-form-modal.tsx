"use client";
import { createActivity } from "@/app/actions/activities";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { FormDate, FormSelect, FormTextarea } from "@/lib/form-utils";
import { ActivityType } from "@/lib/types/prisma";
import { ActivityFormData, activitySchema } from "@/schemas/activity";
import { ActivityType as ActivityTypeEnum } from "@/types/enums/activity-type";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { usePathname } from "next/navigation";
import { useForm } from "react-hook-form";

export default function ActivityFormModal({
  contactId,
  dealId,
  setOpenEditModal,
}: Readonly<{
  contactId?: number;
  dealId?: number;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const pathname = usePathname();
  const form = useForm<ActivityFormData>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      description: "",
      contactId,
      dealId,
      type: ActivityType.CALL,
      date: new Date(),
    },
  });

  const onSubmit = async (data: ActivityFormData) => {
    const result = await createActivity(data, pathname);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="activity-new-form" onSubmit={form.handleSubmit(onSubmit)} >
      <DialogContent>
        <DialogHeader>

          <DialogTitle>Create comment</DialogTitle>
          <DialogDescription>
            Add your comment details here. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <div className="grid grid-cols-2 gap-4">
            <FormSelect
              form={form}
              name="type"
              label="Type*"
              options={Object.entries(ActivityTypeEnum).map(([key, value]) => ({
                value: key,
                label: String(value),
              }))}
              placeholder="Select type"
            />
            <div className="flex flex-col">
              <FormDate form={form} name="date" label="Date*" placeholder="Pick a date" />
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
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Comments cannot be edited or deleted once created.</AlertTitle>
        </Alert>
        <DialogClose asChild>
          <Button variant="outline" className="mr-auto" disabled={form.formState.isSubmitting}>
            Add Task
          </Button>
        </DialogClose>
        
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={form.formState.isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" disabled={form.formState.isSubmitting} form="activity-new-form">
            {form.formState.isSubmitting ? "Creating..." : "Create Activity"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
