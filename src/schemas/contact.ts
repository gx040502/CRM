import z from "zod/v4";

export const contactSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z
    .email("Please enter a valid email address (e.g. name@company.com)")
    .min(1, "Email address is required"),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\+60\s\d{2}-\d{3}\s?\d{0,4}$/.test(val),
      "Please enter a valid phone number (e.g. +60 12-345 6789)",
    ),

  jobTitle: z
    .string()
    .min(1, "Contact's job title is required")
    .max(100, "Job title must be less than 100 characters"),
  linkedIn: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val || val.includes("linkedin.com") || /^https?:\/\/(www\.)?linkedin\.com\/.+/.test(val),
      "Please enter a valid LinkedIn profile URL (e.g. linkedin.com/in/username)",
    ),
  companyId: z.number({ message: "Company is required" }),
  remark: z.string().optional(),
});

export type ContactFormData = z.infer<typeof contactSchema>;
