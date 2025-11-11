"use client";
import { createActivity } from "@/app/actions/activity";
import { Card, CardContent } from "@/components/ui/card";
import { FieldSet } from "@/components/ui/field";
import { FormDate, FormSelect, FormTextarea } from "@/lib/form-utils";
import { ActivityType } from "@/lib/types/prisma";
import { ActivityFormData, activitySchema } from "@/schemas/activity";
import { ActivityType as ActivityTypeEnum } from "@/types/enums/activity-type";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

export default function ActivityForm({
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
    <div>
      <Card>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldSet>
              <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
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
              <div className="relative mt-2">
                <FormTextarea
                  form={form}
                  name="description"
                  label="Add a comment"
                  props={{
                    placeholder: "Enter activity description",
                    className: "pr-12 pb-8",
                  }}
                />
                <button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="absolute right-2 bottom-4 flex items-center justify-center rounded-full bg-blue-500 p-1 text-white hover:bg-blue-600"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-arrow-up-icon lucide-arrow-up"
                  >
                    <path d="m5 12 7-7 7 7" />
                    <path d="M12 19V5" />
                  </svg>
                  {form.formState.isSubmitting ? "Creating..." : "Create Deal"}
                </button>
              </div>
            </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
