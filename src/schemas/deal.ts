import { ContactStatus } from "@prisma/client";
import { z } from "zod";

export const addDealSchema = z.object({
  name: z.string().min(1, "Deal name is required"),
  stage: z.enum(ContactStatus, { message: "Status is required" }),
  expectedValue: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Expected value must be a positive number",
  }),
  actualValue: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Number(val)), {
      message: "Actual value must be a number",
    }),
  closeDate: z
    .string()
    .refine((val) => !val || !isNaN(Date.parse(val)), "Closed date must be a valid date")
    .optional(),
  userId: z.string().min(1, "User is required"),
  contactId: z.string().min(1, "Contact is required"),
});

export type AddDealFormData = z.infer<typeof addDealSchema>;
