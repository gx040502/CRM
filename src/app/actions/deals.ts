"use server";

import prisma from "@/lib/prisma";
import { AddDealFormData, addDealSchema } from "@/schemas/deal";
import { ContactStatus } from "@/lib/types/prisma";

export async function getDeals() {
  try {
    const deals = await prisma.deal.findMany({
      orderBy: { name: "asc" },
      include: {
        contact: { select: { id: true, name: true } },
      },
    });

    return deals;
  } catch (error) {
    console.error("Error fetching deals:", error);
    return [];
  }
}

export type DealListWithContact = NonNullable<
  Awaited<ReturnType<typeof getDeals>>
>;

export async function getDeal(id: string) {
  try {
    const deal=await prisma.deal.findUnique({
    where: { id: Number(id) },
    include: {
      contact: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          linkedIn: true,
          jobTitle: true,
          remark: true,
          company: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          company: true,
        },
      },
    },
  });
    return deal;
  } catch (error) {
    console.error("Error fetching deal:", error);
    return null;
  }
}

export type DealDetailWithContact_User = NonNullable<
  Awaited<ReturnType<typeof getDeal>>
>;

export async function createDeal(formData: AddDealFormData) {
  const validationResult = addDealSchema.safeParse(formData);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, stage, expectedValue, actualValue, closeDate, userId, contactId } = validationResult.data;
  try {
    const newDeal = await prisma.deal.create({
      data: {
        name,
        stage: stage as ContactStatus,
        expectedValue: parseFloat(expectedValue),
        actualValue: actualValue ? parseFloat(actualValue) : null,
        closeDate: closeDate ? new Date(closeDate) : new Date(),
        userId,
        contactId: Number(contactId),
      },
    });

    // Return the created deal id so the client can navigate to the details page.
    return { id: newDeal.id };
  } catch (error) {
    console.error("Error creating deal:", error);
    return { error: "Error creating deal" };
  }
}

export async function updateDealStage(
  dealId: number,
  stage: ContactStatus,
) {
  const updatedDeal = await prisma.deal.update({
    where: { id: dealId },
    data: { stage },
    include: { contact: true },
  });

  return updatedDeal;
}