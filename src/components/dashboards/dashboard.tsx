"use client";

import { DashboardCardStats, RevenueTimeSeriesData } from "@/app/actions/dashboard";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

const revenueChartConfig = {
  expected: {
    label: "Expected Revenue",
    color: "hsl(var(--chart-1))",
  },
  realized: {
    label: "Realized Revenue",
    color: "hsl(var(--chart-2))",
  },
  lost: {
    label: "Lost Revenue",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig;

export default function Dashboard({
  cardStats,
  revenueTimeSeriesData,
}: Readonly<{ cardStats: DashboardCardStats; revenueTimeSeriesData: RevenueTimeSeriesData }>) {
  const [timeRange, setTimeRange] = useState("90d");
  const filteredRevenueData = useMemo(() => {
    const now = new Date();
    let daysToSubtract = 90;
    if (timeRange === "30d") {
      daysToSubtract = 30;
    } else if (timeRange === "7d") {
      daysToSubtract = 7;
    }
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - daysToSubtract);

    return revenueTimeSeriesData.filter((item) => {
      const date = new Date(item.date);
      return date >= startDate;
    });
  }, [revenueTimeSeriesData, timeRange]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Total Contacts</CardDescription>
            <CardTitle className="text-2xl font-bold">{cardStats.totalContacts}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>
              {cardStats.contactsThisMonth} contacts added this month
            </CardDescription>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Deals</CardDescription>
            <CardTitle className="text-2xl font-bold">{cardStats.totalDeals}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>{cardStats.dealsThisMonth} deals added this month</CardDescription>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Revenue</CardDescription>
            <CardTitle className="text-2xl font-bold break-words whitespace-normal">
              {`RM ${cardStats.totalRevenue.toLocaleString("en-MY", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription className="break-words whitespace-normal">
              {`RM ${cardStats.revenueThisMonth.toLocaleString("en-MY", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })} revenue added this month`}
            </CardDescription>
          </CardFooter>
        </Card>
      </div>
      <Card>
        <CardHeader className="flex items-center gap-2 border-b">
          <div className="space-y-1">
            <CardTitle>Total Revenue</CardTitle>
            <CardDescription>
              Showing total revenue expected vs realized and revenue lost
            </CardDescription>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="ml-auto" aria-label="Select a value">
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="90d" className="rounded-lg">
                Last 3 months
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                Last 30 days
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                Last 7 days
              </SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          <ChartContainer config={revenueChartConfig} className="aspect-auto h-[250px] w-full">
            <AreaChart data={filteredRevenueData}>
              <defs>
                <linearGradient id="fillExpected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-expected)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-expected)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillRealized" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-realized)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-realized)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillLost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-lost)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-lost)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });
                }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => {
                      return new Date(value).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                    }}
                    formatter={(value) => {
                      return `RM ${Number(value).toLocaleString("en-MY", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`;
                    }}
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="expected"
                type="natural"
                fill="url(#fillExpected)"
                stroke="var(--color-expected)"
                name="Expected Revenue"
              />
              <Area
                dataKey="realized"
                type="natural"
                fill="url(#fillRealized)"
                stroke="var(--color-realized)"
                name="Realized Revenue"
              />
              <Area
                dataKey="lost"
                type="natural"
                fill="url(#fillLost)"
                stroke="var(--color-lost)"
                name="Lost Revenue"
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
