"use server";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ActivityFormData, activitySchema } from "@/schemas/activity";

export async function createActivity(data: ActivityFormData) {
  const user = await requireAuth();

  const validationResult = activitySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { activityDate, activityType, description, contactId, dealId } = validationResult.data;
  let activity;
  try {
    activity = await prisma.activity.create({
      data: {
        activityDate,
        activityType,
        description,
        contactId,
        dealId: dealId ?? undefined,
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error creating activity:", error);
    return { error: "Failed to create activity" };
  }
}

export async function getContactActivityList(contactId: number) {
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
export type ActivityLists = NonNullable<Awaited<ReturnType<typeof getContactActivityList>>>;

export async function getCompanyActivityList(companyId: number) {
  const companyActivities = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      contacts: {
        include: {
          activities: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  });
  return companyActivities;
}
export type CompanyActivityLists = NonNullable<Awaited<ReturnType<typeof getCompanyActivityList>>>;

export async function getDealActivityList(dealId: number) {
  const dealActivities = await prisma.activity.findMany({
    where: { dealId },
    include: {
      user: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return dealActivities;
}

export async function getActivity(id: number) {
  const activity = await prisma.activity.findUnique({
    where: { id },
  });

  return activity;
}

export type Activity = NonNullable<Awaited<ReturnType<typeof getActivity>>>;
