import z from "zod/v4";


export const userInfoSchema = z.object({
  username: z
    .string()
    .min(1, "Username cannot be empty")
    .regex(/^[A-Za-z\s]+$/, "Username cannot contain numbers or symbols"),
  email: z
    .string()
    .email("Invalid email address — must include '@' and domain"),
  company: z
    .enum(["ASPL", "PixeVision", "ASPL OpenRE"])
    .refine((val) => !!val, { message: "Company is required" }),
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Old password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[A-Za-z]/, "Password must contain at least one letter"),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: "New password cannot be the same as old password",
    path: ["newPassword"],
  });


export type UserInfoFormData = z.infer<typeof userInfoSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;


