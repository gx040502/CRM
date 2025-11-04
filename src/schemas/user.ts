import { UserCompany, UserRole } from "@prisma/client";
import z from "zod/v4";

export const userSchema = z
  .object({
    username: z.string().min(1, "Name is required"),
    email: z.email("Invalid email address"),
    role: z.enum(UserRole, { message: "Role is required" }),
    company: z.enum(UserCompany, { message: "Company is required" }),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export type UserFormData = z.infer<typeof userSchema>;
