"use client";
import { createActivity } from "@/app/actions/activity";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FormSelect, FormTextarea } from "@/lib/form-utils";
import { ActivityFormData, activitySchema } from "@/schemas/activity";
import { ActivityType } from "@/types/enums/activity-type";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns-tz/format";
import { CalendarIcon } from "lucide-react";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { FieldSet } from "../ui/field";

const ACTIVITY_TYPE_OPTIONS = Object.entries(ActivityType).map(([key, value]) => ({
  value: value,
  label: key.replace(/_/g, " "),
}));

export default function ActivityNew({ contactId }: Readonly<{ contactId: number }>) {
  const [isPending, startTransition] = useTransition();
  const form = useForm<ActivityFormData>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      description: "",
      contactId: contactId,
      activityType: ActivityType.CALL,
      activityDate: new Date(),
    },
  });
  const onSubmit = (data: ActivityFormData) =>
    startTransition(async () => {
      await createActivity(data);
    });
  return (
    <div>
      <Card className="rounded-xl border border-gray-100 shadow-lg">
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldSet>
              <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
                <FormSelect
                  form={form}
                  name="activityType"
                  label="Activity Type*"
                  options={ACTIVITY_TYPE_OPTIONS}
                  placeholder="Select activity type"
                />

                {/* Calendar picker beside FormSelect */}
                <div className="flex flex-col">
                  <label className="mb-1 text-sm font-medium text-gray-700">Activity Date*</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {form.watch("activityDate")
                          ? format(form.watch("activityDate")!, "PPP")
                          : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={form.watch("activityDate")}
                        onSelect={(date) => form.setValue("activityDate", date!)}
                      />
                    </PopoverContent>
                  </Popover>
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
                  disabled={isPending}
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
                </button>
              </div>
            </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
