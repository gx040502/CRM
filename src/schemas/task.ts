import { TaskStatus } from "@/lib/types/prisma";
import z from "zod";

export const taskSchema = z.object({
  title: z
    .string()
    .min(1, "Task title is required")
    .max(100, "Title must be less than 100 characters"),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
  status: z.enum(TaskStatus, { message: "Status is required" }),
  startDate: z.date(),
  dueDate: z.date(),
});

export type TaskFormData = z.infer<typeof taskSchema>;
