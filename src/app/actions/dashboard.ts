"use server";

import prisma from "@/lib/prisma";

export async function getDashboardCardStats() {
  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisYear = new Date(now.getFullYear(), 0, 1);

    const totalContacts = await prisma.contact.count();
    const contactsThisMonth = await prisma.contact.count({
      where: { createdAt: { gte: firstDayOfMonth } },
    });

    const totalDeals = await prisma.deal.count();
    const dealsThisMonth = await prisma.deal.count({
      where: { createdAt: { gte: firstDayOfMonth } },
    });

    // Calculate total revenue from deals updated this year
    const allDeals = await prisma.deal.findMany({
      where: { updatedAt: { gte: thisYear } },
      select: {
        actualValue: true,
        expectedValue: true,
        stage: true,
      },
    });

    // For won deals, use actualValue if available, otherwise use 0
    const totalRevenue = allDeals.reduce((sum, deal) => {
      if (deal.stage === "WON") {
        return sum + (deal.actualValue ?? 0);
      }

      return sum;
    }, 0);

    // Calculate revenue from deals created this month
    const dealsCreatedThisMonth = await prisma.deal.findMany({
      where: { createdAt: { gte: firstDayOfMonth } },
      select: {
        actualValue: true,
        expectedValue: true,
        stage: true,
      },
    });

    // For won deals, use actualValue if available, otherwise use expectedValue
    const revenueThisMonth = dealsCreatedThisMonth.reduce((sum, deal) => {
      if (deal.stage === "WON") {
        return sum + (deal.actualValue ?? 0);
      }

      return sum;
    }, 0);

    return {
      totalContacts,
      contactsThisMonth,
      totalDeals,
      dealsThisMonth,
      totalRevenue,
      revenueThisMonth,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      totalContacts: 0,
      contactsThisMonth: 0,
      totalDeals: 0,
      dealsThisMonth: 0,
      totalRevenue: 0,
      revenueThisMonth: 0,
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
