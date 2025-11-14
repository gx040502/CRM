import z from "zod/v4";

export const companySchema = z.object({
  name: z
    .string()
    .min(1, "Company name is required")
    .max(100, "Name must be less than 100 characters"),
  registrationNumber: z
    .string()
    .min(6, "Registration Number is required")
    .max(50, "Registration number must be less than 50 characters"),
  industry: z
    .string()
    .min(1, "Industry is required")
    .max(100, "Industry must be less than 100 characters"),
  website: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val ||
        /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/.test(
          val,
        ),
      "Please enter a valid website URL (e.g. https://example.com)",
    ),
  address: z.string().max(300, "Address must be less than 300 characters").optional(),
});

export type CompanyFormData = z.infer<typeof companySchema>;
