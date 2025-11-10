"use server";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ActivityFormData, activitySchema } from "@/schemas/activity";
import { redirect } from "next/navigation";

export async function createActivity(data: ActivityFormData) {
  const user = await requireAuth();
  const validationResult = activitySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { activityDate, activityType, description, contactId } = validationResult.data;

  let activity;
  try {
    activity = await prisma.activity.create({
      data: {
        activityDate,
        activityType,
        description,
        contactId,
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error creating activity:", error);
    return { error: "Failed to create activity" };
  }

  //redirect(`/contacts/${contactId}`);
}

export async function getActivityList(contactId: number) {
  const activities = await prisma.activity.findMany({
    where: { contactId },
    include: {
      user: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
  return activities;
}

export type ActivityLists = NonNullable<Awaited<ReturnType<typeof getActivityList>>>;
