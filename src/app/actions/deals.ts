"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BusinessUnit, DealStatus, LogAction } from "@/lib/types/prisma";
import { DealFormData, dealSchema } from "@/schemas/deal";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logEvent } from "./logs";

export async function getDeals(businessUnit?: BusinessUnit) {
  try {
    const whereClause = businessUnit ? { owner: { businessUnit } } : {};

    const deals = await prisma.deal.findMany({
      where: whereClause,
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
  const validationResult = dealSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, stage, expectedValue, actualValue, closeDate, contactId, ownerId } =
    validationResult.data;

  let deal;
  try {
    deal = await prisma.deal.create({
      data: {
        name,
        stage,
        expectedValue,
        actualValue,
        closeDate,
        ownerId,
        contactId: contactId,
      },
    });

    await logEvent(LogAction.CREATE, "Deal", deal.id.toString());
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

  const { name, stage, expectedValue, actualValue, closeDate, contactId, ownerId } =
    validationResult.data;

  try {
    const existingDeal = await prisma.deal.findUnique({ where: { id } });
    if (!existingDeal) {
      return { error: "Deal not found" };
    }

    await prisma.deal.update({
      where: { id },
      data: {
        name,
        stage,
        expectedValue,
        actualValue,
        closeDate,
        ownerId,
        contactId: contactId,
      },
    });

    await logEvent(LogAction.UPDATE, "Deal", existingDeal.id.toString());

    revalidatePath(`/deals/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating deal:", error);
    return { error: "Error updating deal" };
  }
}

export async function updateDealStage(id: number, stage: DealStatus) {
  const user = await requireAuth();

  const stagesRequiringActualValue: DealStatus[] = [
    DealStatus.PROPOSAL_SENT,
    DealStatus.NEGOTIATION,
    DealStatus.WON,
  ];

  try {
    const existingDeal = await prisma.deal.findUnique({ where: { id } });
    if (!existingDeal) {
      return { error: "Deal not found" };
    }

    if (stagesRequiringActualValue.includes(stage) && existingDeal.actualValue === null) {
      return { error: "Actual value must be set before moving to this stage" };
    }

    await prisma.deal.update({
      where: { id },
      data: { stage },
      include: { contact: true },
    });

    await logEvent(
      LogAction.UPDATE,
      "Deal",
      existingDeal.id.toString(),
      `Deal stage updated to ${stage} by ${user.username}`,
    );

    revalidatePath("/deals");
    return { success: true };
  } catch (error) {
    console.error("Error updating deal stage:", error);
    return { error: "Failed to update deal stage" };
  }
}
