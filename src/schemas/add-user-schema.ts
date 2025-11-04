import { z } from "zod";
import { UserCompany, UserRole } from "@prisma/client";

export const addUserSchema = z
  .object({
    username: z.string().min(1, "Name is required"),
    email: z.email("Invalid email address"),
    role: z.enum(UserRole).refine((val) => !!val, { message: "Role is required" }),
    company: z.enum(UserCompany).refine((val) => !!val, { message: "Company is required" }),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

