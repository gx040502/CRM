"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { LogAction, TaskStatus } from "@/lib/types/prisma";
import { TaskFormData, taskSchema } from "@/schemas/task";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logEvent } from "./logs";

export async function getTasks() {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { title: "asc" },
      include: { user: { select: { id: true, username: true } } },
    });

    return tasks;
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return [];
  }
}
export type TaskListWithUser = NonNullable<Awaited<ReturnType<typeof getTasks>>>;

export async function getTask(id: number) {
  try {
    const task = await prisma.task.findUnique({ where: { id } });

    return task;
  } catch (error) {
    console.error("Error fetching task:", error);
    return null;
  }
}
export type Task = NonNullable<Awaited<ReturnType<typeof getTask>>>;

export async function getTaskCoreRelations(id: number) {
  try {
    const task = await prisma.task.findUnique({
      where: { id },
      select: { user: { select: { id: true, username: true } } },
    });

    return task;
  } catch (error) {
    console.error("Error fetching task:", error);
    return null;
  }
}
export type TaskCoreRelations = NonNullable<Awaited<ReturnType<typeof getTaskCoreRelations>>>;

export async function createTask(data: TaskFormData) {
  const user = await requireAuth();

  const validationResult = taskSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { title, description, status, startDate, dueDate } = validationResult.data;

  try {
    const task = await prisma.task.create({
      data: {
        title,
        description,
        status,
        startDate,
        dueDate,
        userId: user.id,
      },
    });

    await logEvent(LogAction.CREATE, "Task", task.id.toString());

    redirect("/tasks");
  } catch (error) {
    console.error("Error creating task:", error);
    return { error: "Failed to create task" };
  }
}

export async function updateTask(id: number, data: TaskFormData) {
  const validationResult = taskSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { title, description, status, startDate, dueDate } = validationResult.data;

  try {
    const existingTask = await prisma.task.findUnique({ where: { id } });
    if (!existingTask) return { error: "Task not found" };

    await prisma.task.update({
      where: { id },
      data: {
        title,
        description,
        status,
        startDate,
        dueDate,
      },
    });

    await logEvent(LogAction.UPDATE, "Task", existingTask.id.toString());

    revalidatePath(`/tasks`);
    return { success: true };
  } catch (error) {
    console.error("Error updating task:", error);
    return { error: "Failed to update task" };
  }
}

export async function updateTaskStage(id: number, status: TaskStatus) {
  const user = await requireAuth();

  try {
    const existingTask = await prisma.task.findUnique({ where: { id } });
    if (!existingTask) return { error: "Task not found" };

    await prisma.task.update({
      where: { id },
      data: { status },
      include: { user: true },
    });

    await logEvent(
      LogAction.UPDATE,
      "Task",
      existingTask.id.toString(),
      `Task status updated to ${status} by ${user.username}`,
    );

    revalidatePath("/tasks");
    return { success: true };
  } catch (error) {
    console.error("Error updating task:", error);
    return { error: "Failed to update task" };
  }
}
