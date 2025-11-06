import z from "zod";
import { TaskStatus } from "@prisma/client";

export const taskSchema = z.object({
  title: z
    .string()
    .min(1, "Task title is required")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional(),
  status: z.enum(TaskStatus, { message: "Status is required" }),
  startDate: z
    .string()
    .refine((val) => !val || !isNaN(Date.parse(val)), "Start date must be a valid date")
    .optional(),
  dueDate: z
    .string()
    .refine((val) => !val || !isNaN(Date.parse(val)), "Due date must be a valid date")
    .optional(),
  userId: z.string().min(1, "User ID is required").max(100, "User ID must be less than 100 characters"),
});

export type TaskFormData = z.infer<typeof taskSchema>;
