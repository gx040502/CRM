import { ActivityType } from "@/types/enums/activity-type";
import z from "zod/v4";

export const activitySchema = z
  .object({
    activityType: z.enum(ActivityType, { message: "Activity Type is required" }),
    activityDate: z.date({ message: "Activity Date is required" }),
    description: z.string().min(1, "Description is required"),
    contactId: z.number().min(1, "Invalid contact ID"),
  });

export type ActivityFormData = z.infer<typeof activitySchema>;
