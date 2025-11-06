"use server";

import prisma from "@/lib/prisma";
import { TaskFormData, taskSchema } from "@/schemas/task";
import { TaskStatus } from "@prisma/client";
import { redirect } from "next/navigation";

export async function getTasks() {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { title: "asc" },
      include: {
        user: { select: { id: true, username: true } }
      }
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
        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                user: { select: { id: true, username: true } }
            }
        });
        return task;
    } catch (error) {
        console.error("Error fetching task:", error);
        return null;
    }
}
export type taskWithUser = NonNullable<Awaited<ReturnType<typeof getTask>>>;

export async function createTask(formData: TaskFormData) {
  const result = taskSchema.safeParse(formData);
  if (!result.success) {
    const firstError = result.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { title, description, status, startDate, dueDate, userId } = result.data;

  try {
    const newTask = await prisma.task.create({
      data: {
        title,
        description,
        status,
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        userId,
      },
    });
    redirect(`/tasks/${newTask.id}`);
  } catch (error) {
    console.error("Error creating task:", error);
    return { error: "Failed to create task" };
  }
}

export async function updateTaskStage(taskId: number, status: TaskStatus) {
  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: { status },
    include: { user: true },
  });
  return updatedTask;
}
