import { UserCompany } from "@/types/enums/user-company";
import z from "zod/v4";

export const userInfoSchema = z.object({
  username: z
    .string()
    .min(1, "Username cannot be empty")
    .regex(/^[A-Za-z\s]+$/, "Username cannot contain numbers or symbols"),
  email: z.email("Invalid email address"),
  company: z.enum(UserCompany).refine((val) => !!val, { message: "Company is required" }),
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Old password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: "New password cannot be the same as old password",
    path: ["newPassword"],
  });

export type UserInfoFormData = z.infer<typeof userInfoSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
