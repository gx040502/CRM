import { ActivityType } from "@/lib/types/prisma";
import z from "zod/v4";

export const activitySchema = z.object({
  activityType: z.enum(ActivityType, { message: "Type is required" }),
  activityDate: z.date({ message: "Activity Date is required" }),
  description: z.string().min(1, "Description is required"),
  contactId: z.number().min(1, "Invalid contact ID"),
  dealId: z.number().min(1, "Invalid deal ID").optional(),
});

export type ActivityFormData = z.infer<typeof activitySchema>;
