import z from "zod/v4";

export const accountSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.email("Invalid email address"),
});
export type AccountFormData = z.infer<typeof accountSchema>;

export const passwordSchema = z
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
export type PasswordFormData = z.infer<typeof passwordSchema>;

export const geminiKeySchema = z.object({
  geminiKey: z.string().min(10, "API key is too short"),
});
export type ApiKeyFormData = z.infer<typeof geminiKeySchema>;
