"use client";
import { ActivityLists, updateActivity } from "@/app/actions/activities";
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
import { ActivityFormData, activitySchema } from "@/schemas/activity";
import { ActivityType as ActivityTypeEnum } from "@/types/enums/activity-type";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function ActivityEditModal({
  activity,
  openEditModal,
  setOpenEditModal,
}: Readonly<{
  activity: ActivityLists[number];
  openEditModal: boolean;
  setOpenEditModal: (open: boolean) => void;
}>) {
  const pathname = usePathname();
  const form = useForm<ActivityFormData>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      type: activity.type,
      date: activity.date,
      description: activity.description,
      contactId: activity.contactId,
      dealId: activity.dealId ?? undefined,
    },
  });

  useEffect(() => {
    if (openEditModal) {
      form.reset({
        type: activity.type,
        date: activity.date,
        description: activity.description,
        contactId: activity.contactId,
        dealId: activity.dealId ?? undefined,
      });
    }
  }, [openEditModal, activity, form]);

  const onSubmit = async (data: ActivityFormData) => {
    const result = await updateActivity(activity.id, data, pathname);
    if (result?.error) {
      form.setError("root", { type: "server", message: result.error });
    } else {
      setOpenEditModal(false);
    }
  };

  return (
    <form id="activity-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Comment</DialogTitle>
          <DialogDescription>
            Make changes to your comment here. Click save when you&apos;re done.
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
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={form.formState.isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
            form="activity-edit-form"
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </form>
  );
}
