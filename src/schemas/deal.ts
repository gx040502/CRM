import { DealStatus } from "@/lib/types/prisma";
import { z } from "zod/v4";

export const dealSchema = z.object({
  name: z.string().min(1, "Deal name is required"),
  stage: z.enum(DealStatus).refine((val) => !!val, { message: "Status is required" }),
  expectedValue: z
    .number({ message: "Expected value is required" })
    .positive("Expected value must be a positive number"),
  actualValue: z.number().positive("Actual value must be a positive number").optional(),
  closeDate: z.date({ message: "Close date is required" }),
  contactId: z.number().min(1, "Contact is required"),
});

export type DealFormData = z.infer<typeof dealSchema>;
