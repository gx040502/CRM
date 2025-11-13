import { UserCompany } from "@/lib/types/prisma";
import z from "zod/v4";

export const userInfoSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.email("Invalid email address"),
  company: z.enum(UserCompany).refine((val) => !!val, { message: "Company is required" }),
});

export const geminiKeySchema = z.object({
  geminiKey: z
    .string()
    .min(10, "API key is too short")
    .startsWith("sk-", "API key should start with 'sk-'"),
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Old password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: "New password cannot be the same as old password",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type UserInfoFormData = z.infer<typeof userInfoSchema>;
export type ApiKeyFormData = z.infer<typeof geminiKeySchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
