import { BusinessUnit, UserRole } from "@/lib/types/prisma";
import z from "zod/v4";

// Base schema without password fields
const userBaseSchema = z.object({
  username: z.string().min(1, "Name is required"),
  email: z.email("Invalid email address"),
  role: z.enum(UserRole, { message: "Role is required" }),
  businessUnit: z.enum(BusinessUnit, { message: "Business Unit is required" }),
});

// Schema for creating new users (with required passwords)
export const userSchema = userBaseSchema
  .extend({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
    salesTarget: z
      .number("Sales Target is required for this stage")
      .positive("Sales Target must be a positive number"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export const userEditSchema = userBaseSchema;

export type UserFormData = z.infer<typeof userSchema>;
export type UserEditFormData = z.infer<typeof userBaseSchema>;
