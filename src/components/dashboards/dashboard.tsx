"use client";
import { DashboardCardStats, RevenueTimeSeriesData } from "@/app/actions/dashboard";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMYRCurrency } from "@/lib/utils";
import { DealStatusEnum } from "@/types/enums/deal-status";
import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

const revenueChartConfig = {
  expected: { label: "Expected Revenue", color: "#4f46e5" }, // Indigo
  realized: { label: "Realized Revenue", color: "#22c55e" }, // Green
  lost: { label: "Lost Revenue", color: "#ef4444" }, // Red
};

export default function Dashboard({
  cardStats,
  revenueTimeSeriesData,
}: Readonly<{
  cardStats: DashboardCardStats;
  revenueTimeSeriesData: RevenueTimeSeriesData;
}>) {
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
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Total Contacts</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80">
                  <div className="flex justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle>Total Contacts</CardTitle>
                      <CardDescription>
                        Total number of all{" "}
                        <span className="text-foreground font-medium">contacts</span> for both the
                        overall and the current month.
                      </CardDescription>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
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
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Total Active Deals</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 p-4">
                  <div className="flex flex-col gap-3">
                    <CardTitle>Total Active Deals</CardTitle>
                    <CardDescription>
                      Total number of all{" "}
                      <span className="text-foreground font-medium">active deals</span> for both the
                      overall pipeline and the current month.
                    </CardDescription>
                    <div className="text-sm">
                      <span className="font-semibold">Includes stages:</span>
                      <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                        {[
                          DealStatusEnum.QUALIFIED,
                          DealStatusEnum.FOLLOW_UP,
                          DealStatusEnum.MEETING_PRESENTATION,
                          DealStatusEnum.DEMO_POC,
                          DealStatusEnum.PROPOSAL_SENT,
                          DealStatusEnum.NEGOTIATION,
                        ].map((stage) => (
                          <li key={stage}>{stage}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="text-2xl font-bold">{cardStats.totalActiveDeals}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>
              {cardStats.activeDealsThisMonth} active deals added this month
            </CardDescription>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between">
              <CardDescription>Total Non-Active Deals</CardDescription>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                    i
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 p-4">
                  <div className="flex flex-col gap-3">
                    <CardTitle>Total Non-Active Deals</CardTitle>
                    <CardDescription>
                      Total number of all{" "}
                      <span className="text-foreground font-medium">non-active deals</span> for both
                      the overall pipeline and the current month.
                    </CardDescription>
                    <div className="text-sm">
                      <span className="font-semibold">Includes stages:</span>
                      <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                        {[
                          DealStatusEnum.NEW,
                          DealStatusEnum.CONTACTED,
                          DealStatusEnum.INTERESTED,
                          DealStatusEnum.DELAYED,
                          DealStatusEnum.LOST,
                        ].map((stage) => (
                          <li key={stage}>{stage}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <CardTitle className="text-2xl font-bold">{cardStats.totalNonActiveDeals}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>
              {cardStats.nonActiveDealsThisMonth} non-active deals added this month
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
                      return formatMYRCurrency(Number(value));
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
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex h-full flex-col gap-4 lg:col-span-1">
          <Card className="flex flex-1 flex-col">
            <CardHeader>
              <div className="flex flex-row items-center justify-between">
                <CardDescription>Expected Active Revenue:</CardDescription>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                      i
                    </Badge>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80 p-4">
                    <div className="flex flex-col gap-3">
                      <CardTitle>Expected Active Revenue</CardTitle>
                      <CardDescription>
                        Total expected value of all{" "}
                        <span className="text-foreground font-medium">active deals</span>
                      </CardDescription>
                      <div className="text-sm">
                        <span className="font-semibold">Includes stages:</span>
                        <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                          {[
                            DealStatusEnum.QUALIFIED,
                            DealStatusEnum.FOLLOW_UP,
                            DealStatusEnum.MEETING_PRESENTATION,
                            DealStatusEnum.DEMO_POC,
                            DealStatusEnum.PROPOSAL_SENT,
                            DealStatusEnum.NEGOTIATION,
                          ].map((stage) => (
                            <li key={stage}>{stage}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              </div>
              <CardTitle className="my-8 text-4xl font-bold break-words whitespace-normal">
                {formatMYRCurrency(cardStats.totalActiveRevenue)}
              </CardTitle>
            </CardHeader>
            <CardFooter className="mt-auto">
              <CardDescription className="break-words whitespace-normal">
                {`${formatMYRCurrency(cardStats.totalActiveRevenueThisMonth)} added this month`}
              </CardDescription>
            </CardFooter>
          </Card>
          <Card className="flex flex-1 flex-col">
            <CardHeader>
              <div className="flex flex-row items-center justify-between">
                <CardDescription>Total Revenue Realized:</CardDescription>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <Badge className="h-5 min-w-5 cursor-pointer rounded-full px-1 font-mono tabular-nums">
                      i
                    </Badge>
                  </HoverCardTrigger>

                  <HoverCardContent className="w-80 p-4">
                    <div className="flex flex-col gap-3">
                      <CardTitle>Total Revenue Realized</CardTitle>
                      <CardDescription>
                        Total actual value of all{" "}
                        <span className="text-foreground font-medium">closed deals</span>
                      </CardDescription>
                      <div className="text-sm">
                        <span className="font-semibold">Includes stages:</span>
                        <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                          <li>{DealStatusEnum.WON}</li>
                        </ul>
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              </div>
              <CardTitle className="my-8 text-4xl font-bold break-words whitespace-normal">
                {formatMYRCurrency(cardStats.totalRealisedRevenue)}
              </CardTitle>
            </CardHeader>
            <CardFooter className="mt-auto">
              <CardDescription className="break-words whitespace-normal">
                {`${formatMYRCurrency(cardStats.totalRealisedRevenueThisMonth)} added this month`}
              </CardDescription>
            </CardFooter>
          </Card>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card className="flex h-full flex-col">
            <CardHeader className="flex items-center gap-2 border-b">
              <div className="space-y-1">
                <CardTitle>Total Revenuee</CardTitle>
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
                          return formatMYRCurrency(Number(value));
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
      </div>
    </div>
  );
}
