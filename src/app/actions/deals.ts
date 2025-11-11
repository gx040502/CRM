"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { DealStatus } from "@/lib/types/prisma";
import { DealFormData, dealSchema } from "@/schemas/deal";
import { redirect } from "next/navigation";

export async function getDeals() {
  try {
    const deals = await prisma.deal.findMany({
      orderBy: { name: "asc" },
      include: { contact: { select: { id: true, name: true } } },
    });

    return deals;
  } catch (error) {
    console.error("Error fetching deals:", error);
    return [];
  }
}
export type DealListWithContact = NonNullable<Awaited<ReturnType<typeof getDeals>>>;

export async function getDeal(id: number) {
  try {
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        contact: {
          include: {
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
export type DealDetailWithContactAndUser = NonNullable<Awaited<ReturnType<typeof getDeal>>>;

export async function createDeal(formData: DealFormData) {
  const user = await requireAuth();

  const validationResult = dealSchema.safeParse(formData);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, stage, expectedValue, actualValue, closeDate, contactId } = validationResult.data;

  let deal;
  try {
    deal = await prisma.deal.create({
      data: {
        name,
        stage,
        expectedValue,
        actualValue,
        closeDate,
        userId: user.id,
        contactId: contactId,
      },
    });
  } catch (error) {
    console.error("Error creating deal:", error);
    return { error: "Error creating deal" };
  }

  redirect(`/deals/${deal.id}`);
}

export async function updateDealStage(dealId: number, stage: DealStatus) {
  const stagesRequiringActualValue: DealStatus[] = [
    DealStatus.PROPOSAL_SENT,
    DealStatus.NEGOTIATION,
    DealStatus.WON,
  ];

  if (stagesRequiringActualValue.includes(stage)) {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      select: { actualValue: true },
    });
    if (!deal) throw new Error("Deal not found");

    if (deal.actualValue === null)
      throw new Error("Actual value must be set before moving to this stage");
  }

  const updatedDeal = await prisma.deal.update({
    where: { id: dealId },
    data: { stage },
    include: { contact: true },
  });

  return updatedDeal;
}
