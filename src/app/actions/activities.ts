"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { LogAction } from "@/lib/types/prisma";
import { ActivityFormData, activitySchema } from "@/schemas/activity";
import { revalidatePath } from "next/cache";
import { logEvent } from "./logs";

export async function createActivity(data: ActivityFormData, pathname: string) {
  const user = await requireAuth();

  const validationResult = activitySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { date, type, description, contactId, dealId } = validationResult.data;

  try {
    const activity = await prisma.activity.create({
      data: {
        date,
        type,
        description,
        contactId,
        dealId: dealId ?? undefined,
        userId: user.id,
      },
    });

    await logEvent(LogAction.CREATE, "Activity", activity.id.toString());

    revalidatePath(pathname);
    return { success: true };
  } catch (error) {
    console.error("Error creating activity:", error);
    return { error: "Failed to create activity" };
  }
}

export async function updateActivity(id: number, data: ActivityFormData, pathname: string) {
  const validationResult = activitySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { date, type, description, contactId, dealId } = validationResult.data;

  try {
    const existingActivity = await prisma.activity.findFirst({ where: { id } });
    if (!existingActivity) return { error: "Activity not found" };

    await prisma.activity.update({
      where: { id },
      data: {
        date,
        type,
        description,
        contactId,
        dealId: dealId ?? null,
      },
    });

    await logEvent(LogAction.UPDATE, "Activity", existingActivity.id.toString());

    revalidatePath(pathname);
    return { success: true };
  } catch (error) {
    console.error("Error updating activity:", error);
    return { error: "Failed to update activity" };
  }
}

export async function getContactActivityList(contactId: number) {
  try {
    const contactActivities = await prisma.activity.findMany({
      where: { contactId },
      include: { user: { select: { id: true, username: true } } },
      orderBy: { createdAt: "desc" },
    });

    return contactActivities;
  } catch (error) {
    console.error("Error fetching contact activities:", error);
    return [];
  }
}
export type ActivityLists = NonNullable<Awaited<ReturnType<typeof getContactActivityList>>>;

export async function getCompanyActivityList(companyId: number) {
  try {
    const companyActivities = await prisma.activity.findMany({
      where: { contact: { companyId } },
      include: { user: true },
      orderBy: { createdAt: "desc" },
    });
    return companyActivities;
  } catch (error) {
    console.error("Error fetching company activities:", error);
    return [];
  }
}
export type CompanyActivityLists = NonNullable<Awaited<ReturnType<typeof getCompanyActivityList>>>;

export async function getDealActivityList(dealId: number) {
  try {
    const dealActivities = await prisma.activity.findMany({
      where: { dealId },
      include: { user: true },
      orderBy: { createdAt: "desc" },
    });

    return dealActivities;
  } catch (error) {
    console.error("Error fetching deal activities:", error);
    return [];
  }
}
