"use server";

import prisma from "@/lib/prisma";
import { AddDealFormData, addDealSchema } from "@/schemas/deal";
import { ContactStatus } from "@/lib/types/prisma";
import { redirect } from "next/navigation";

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


