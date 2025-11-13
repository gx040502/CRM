"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ActivityFormData, activitySchema } from "@/schemas/activity";

export async function createActivity(data: ActivityFormData) {
  try {
    const user = await requireAuth();

    const validationResult = activitySchema.safeParse(data);
    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0]?.message;
      return { error: firstError || "Validation failed" };
    }

    const { activityDate, activityType, description, contactId, dealId } = validationResult.data;
    const activity = await prisma.activity.create({
      data: {
        activityDate,
        activityType,
        description,
        contactId,
        dealId: dealId ?? undefined,
        userId: user.id,
      },
    });

    return { success: true, data: activity };
  } catch (error) {
    console.error("Error creating activity:", error);
    return { error: "Failed to create activity" };
  }
}

export async function getContactActivityList(contactId: number) {
  try {
    const contactActivities = await prisma.activity.findMany({
      where: { contactId },
      include: { user: true },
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
