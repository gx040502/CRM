import { DealStatus } from "@/lib/types/prisma";
import { z } from "zod/v4";

export const dealSchema = z
  .object({
    name: z.string().min(5, "Deal name must be at least 5 characters"),
    stage: z.enum(DealStatus, "Status is required"),
    expectedValue: z
      .number("Expected value is required")
      .positive("Expected value must be a positive number"),
    actualValue: z
      .number("Actual value is required for this stage")
      .positive("Actual value must be a positive number")
      .optional(),
    closeDate: z.date("Close date is required"),
    contactId: z.number("Contact is required"),
    ownerId: z.string("Owner is required"),
  })
  .refine(
    ({ stage, actualValue }) => {
      const requiredStages: DealStatus[] = [
        DealStatus.PROPOSAL_SENT,
        DealStatus.NEGOTIATION,
        DealStatus.WON,
      ];
      return !requiredStages.includes(stage) || actualValue !== undefined;
    },
    {
      error: "Actual value is required for this stage",
      path: ["actualValue"],
    },
  );

export type DealFormData = z.infer<typeof dealSchema>;
