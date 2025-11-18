"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { DealStatus } from "@/lib/types/prisma";
import { DealFormData, dealSchema } from "@/schemas/deal";
import { revalidatePath } from "next/cache";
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
    const deal = await prisma.deal.findUnique({ where: { id } });

    return deal;
  } catch (error) {
    console.error("Error fetching deal:", error);
    return null;
  }
}
export type Deal = NonNullable<Awaited<ReturnType<typeof getDeal>>>;

export async function getDealCoreRelations(id: number) {
  try {
    const deal = await prisma.deal.findUnique({
      where: { id },
      select: {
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
        owner: {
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
export type DealCoreRelations = NonNullable<Awaited<ReturnType<typeof getDealCoreRelations>>>;

export async function createDeal(data: DealFormData) {
  const user = await requireAuth();

  const validationResult = dealSchema.safeParse(data);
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
        ownerId: user.id,
        contactId: contactId,
      },
    });
  } catch (error) {
    console.error("Error creating deal:", error);
    return { error: "Error creating deal" };
  }

  redirect(`/deals/${deal.id}`);
}

export async function updateDeal(id: number, data: DealFormData) {
  const user = await requireAuth();

  const validationResult = dealSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, stage, expectedValue, actualValue, closeDate, contactId } = validationResult.data;

  try {
    await prisma.deal.update({
      where: { id },
      data: {
        name,
        stage,
        expectedValue,
        actualValue,
        closeDate,
        ownerId: user.id,
        contactId: contactId,
      },
    });

    revalidatePath(`/deals/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating deal:", error);
    return { error: "Error updating deal" };
  }
}

export async function updateDealStage(id: number, stage: DealStatus) {
  const stagesRequiringActualValue: DealStatus[] = [
    DealStatus.PROPOSAL_SENT,
    DealStatus.NEGOTIATION,
    DealStatus.WON,
  ];

  try {
    if (stagesRequiringActualValue.includes(stage)) {
      const deal = await prisma.deal.findUnique({
        where: { id },
        select: { actualValue: true },
      });
      if (!deal) return { error: "Deal not found" };

      if (deal.actualValue === null)
        return { error: "Actual value must be set before moving to this stage" };
    }

    const updatedDeal = await prisma.deal.update({
      where: { id },
      data: { stage },
      include: { contact: true },
    });

    return { success: true, deal: updatedDeal };
  } catch (error) {
    console.error("Error updating deal stage:", error);
    return { error: "Failed to update deal stage" };
  }
}
