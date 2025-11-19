"use server";

import prisma from "@/lib/prisma";
import { ActiveStatusEnum, NonActiveStatusEnum } from "@/types/enums/deal-status";

export async function getDashboardCardStats() {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisYear = new Date(now.getFullYear(), 0, 1);

  try {
    const totalContacts = await prisma.contact.count();
    const contactsThisMonth = await prisma.contact.count({
      where: { createdAt: { gte: firstDayOfMonth } },
    });
    const totalActiveDeals = await prisma.deal.count({
      where: { stage: { in: Object.values(ActiveStatusEnum) } },
    });
    const totalNonActiveDeals = await prisma.deal.count({
      where: { stage: { in: Object.values(NonActiveStatusEnum) } },
    });

    const activeDealsThisMonth = await prisma.deal.count({
      where: {
        createdAt: { gte: firstDayOfMonth },
        stage: { in: Object.values(ActiveStatusEnum) },
      },
    });

    const nonActiveDealsThisMonth = await prisma.deal.count({
      where: {
        createdAt: { gte: firstDayOfMonth },
        stage: { in: Object.values(NonActiveStatusEnum) },
      },
    });

    const allExpectedDeals = await prisma.deal.findMany({
      where: {
        updatedAt: { gte: thisYear },
        stage: { in: [...Object.values(ActiveStatusEnum), ...Object.values(NonActiveStatusEnum)] },
      },
      select: {
        expectedValue: true,
      },
    });

    const totalExpectedRevenue = allExpectedDeals.reduce((sum, deal) => {
      return sum + (deal.expectedValue ?? 0);
    }, 0);

    const allExpectedDealsThisMonth = await prisma.deal.findMany({
      where: {
        createdAt: { gte: firstDayOfMonth },
        stage: { in: [...Object.values(ActiveStatusEnum), ...Object.values(NonActiveStatusEnum)] },
      },
      select: {
        expectedValue: true,
      },
    });

    const totalExpectedRevenueThisMonth = allExpectedDealsThisMonth.reduce((sum, deal) => {
      return sum + (deal.expectedValue ?? 0);
    }, 0);

    const allActiveDeals = await prisma.deal.findMany({
      where: { updatedAt: { gte: thisYear }, stage: { in: Object.values(ActiveStatusEnum) } },
      select: {
        expectedValue: true,
      },
    });

    const totalActiveRevenue = allActiveDeals.reduce((sum, deal) => {
      return sum + (deal.expectedValue ?? 0);
    }, 0);

    const allActiveDealsThisMonth = await prisma.deal.findMany({
      where: {
        createdAt: { gte: firstDayOfMonth },
        stage: { in: Object.values(ActiveStatusEnum) },
      },
      select: {
        expectedValue: true,
      },
    });

    const totalActiveRevenueThisMonth = allActiveDealsThisMonth.reduce((sum, deal) => {
      return sum + (deal.expectedValue ?? 0);
    }, 0);

    const allNonActiveDeals = await prisma.deal.findMany({
      where: { updatedAt: { gte: thisYear }, stage: { in: Object.values(NonActiveStatusEnum) } },
      select: {
        expectedValue: true,
      },
    });

    const totalNonActiveRevenue = allNonActiveDeals.reduce((sum, deal) => {
      return sum + (deal.expectedValue ?? 0);
    }, 0);

    const allNonActiveDealsThisMonth = await prisma.deal.findMany({
      where: {
        createdAt: { gte: firstDayOfMonth },
        stage: { in: Object.values(NonActiveStatusEnum) },
      },
      select: {
        expectedValue: true,
      },
    });

    const totalNonActiveRevenueThisMonth = allNonActiveDealsThisMonth.reduce((sum, deal) => {
      return sum + (deal.expectedValue ?? 0);
    }, 0);

    const allRealisedDeals = await prisma.deal.findMany({
      where: { updatedAt: { gte: thisYear }, stage: { in: ["WON"] } },
      select: {
        actualValue: true,
      },
    });

    const totalRealisedRevenue = allRealisedDeals.reduce((sum, deal) => {
      return sum + (deal.actualValue ?? 0);
    }, 0);

    const allRealisedDealsThisMonth = await prisma.deal.findMany({
      where: { createdAt: { gte: firstDayOfMonth }, stage: { in: ["WON"] } },
      select: {
        actualValue: true,
      },
    });

    const totalRealisedRevenueThisMonth = allRealisedDealsThisMonth.reduce((sum, deal) => {
      return sum + (deal.actualValue ?? 0);
    }, 0);

    return {
      totalContacts,
      contactsThisMonth,
      totalActiveDeals,
      totalNonActiveDeals,
      activeDealsThisMonth,
      nonActiveDealsThisMonth,
      totalExpectedRevenue,
      totalExpectedRevenueThisMonth,
      totalActiveRevenue,
      totalActiveRevenueThisMonth,
      totalNonActiveRevenue,
      totalNonActiveRevenueThisMonth,
      totalRealisedRevenue,
      totalRealisedRevenueThisMonth,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      totalContacts: 0,
      contactsThisMonth: 0,
      totalActiveDeals: 0,
      totalNonActiveDeals: 0,
      activeDealsThisMonth: 0,
      nonActiveDealsThisMonth: 0,
      totalExpectedRevenue: 0,
      totalExpectedRevenueThisMonth: 0,
      totalActiveRevenue: 0,
      totalActiveRevenueThisMonth: 0,
      totalNonActiveRevenue: 0,
      totalNonActiveRevenueThisMonth: 0,
      totalRealisedRevenue: 0,
      totalRealisedRevenueThisMonth: 0,
    };
  }
}
export type DashboardCardStats = Awaited<ReturnType<typeof getDashboardCardStats>>;

export async function getRevenueTimeSeriesData() {
  try {
    // Get deals for revenue time series (last 90 days)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const deals = await prisma.deal.findMany({
      where: {
        closeDate: { gte: ninetyDaysAgo },
        stage: { in: ["WON", "LOST"] },
      },
      select: {
        closeDate: true,
        expectedValue: true,
        actualValue: true,
        stage: true,
      },
      orderBy: { closeDate: "asc" },
    });

    // Group deals by date and calculate revenue metrics
    const revenueByDate: Record<string, { expected: number; realized: number; lost: number }> = {};

    for (const deal of deals) {
      const date = deal.closeDate.toISOString().split("T")[0];

      if (!revenueByDate[date]) {
        revenueByDate[date] = { expected: 0, realized: 0, lost: 0 };
      }

      if (deal.stage === "WON") {
        revenueByDate[date].expected += deal.expectedValue;
        revenueByDate[date].realized += deal.actualValue ?? 0;
      } else if (deal.stage === "LOST") {
        revenueByDate[date].lost += deal.expectedValue;
      }
    }

    return Object.entries(revenueByDate)
      .map(([date, values]) => ({
        date,
        expected: values.expected,
        realized: values.realized,
        lost: values.lost,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return [];
  }
}
export type RevenueTimeSeriesData = Awaited<ReturnType<typeof getRevenueTimeSeriesData>>;
