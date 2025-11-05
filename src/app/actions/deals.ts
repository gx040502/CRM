"use server";

import prisma from "@/lib/prisma";
import { addDealSchema } from "@/schemas/deal-schema";
import { ContactStatus } from "@prisma/client";

export async function getDeals() {
  try {
    const deals = await prisma.deal.findMany({
      orderBy: { name: "asc" },
      include: {
        contact: { select: { id: true, name: true } }
      }
    });
    return deals;
  } catch (error) {
    console.error("Error fetching deals:", error);
    return [];
  }
}

export type DealListWithContact = NonNullable<Awaited<ReturnType<typeof getDeals>>>;

export async function createDeal(formData: any) {
  try {
    const result = addDealSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.flatten().fieldErrors };
    }
    const { name, stage, expectedValue, actualValue, closeDate, userId, contactId } = result.data;
    const newDeal = await prisma.deal.create({
      data: {
        name,
        stage,
        expectedValue: parseFloat(expectedValue),
        actualValue: actualValue ? parseFloat(actualValue) : null,
        closeDate: new Date(closeDate),
        user: { connect: { id: userId } },
        contact: { connect: { id: parseInt(contactId) } },
      },
      select: { id: true }, 
    });

    return { success: true, id: newDeal.id };
  } catch (err: any) {
    console.error("Error creating deal:", err);
    return { error: { _general: [err.message || "Something went wrong"] } };
  }
}

export async function updateDealStage(dealId: number, stage: ContactStatus) {
  // Update the deal
  const updatedDeal = await prisma.deal.update({
    where: { id: dealId },
    data: { stage },
    include: { contact: true }, // include contact for updating
  });
  return updatedDeal;
}

