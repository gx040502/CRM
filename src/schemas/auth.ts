import z from "zod/v4";

export const loginSchema = z.object({
  username: z.string("Invalid username"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
