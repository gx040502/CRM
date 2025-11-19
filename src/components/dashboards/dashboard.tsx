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
import { cn, formatMYRCurrency } from "@/lib/utils";
import { useMemo, useState,useEffect } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { CalendarEvent } from "../ui/full-calendar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CompanyList } from "@/app/actions/companies";
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const googleTailwindColorMap: Record<string, string> = {
  "1": "bg-indigo-500",
  "2": "bg-green-500",
  "3": "bg-purple-500",
  "4": "bg-red-500",
  "5": "bg-teal-500",
  "6": "bg-gray-500",
  "7": "bg-green-600",
  "8": "bg-blue-500",
  "9": "bg-pink-500",
  "10": "bg-yellow-400",
  "11": "bg-orange-500",
};

const getEventColorClass = (color?: string) => {
  if (!color) return "bg-gray-400";
  if (googleTailwindColorMap[color]) return googleTailwindColorMap[color];
  const asNum = String(Number(color));
  if (googleTailwindColorMap[asNum]) return googleTailwindColorMap[asNum];
  return "bg-gray-400";
};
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
  todayEvents,
  companies
}: Readonly<{ cardStats: DashboardCardStats; revenueTimeSeriesData: RevenueTimeSeriesData; todayEvents: CalendarEvent[]; companies:CompanyList}>) {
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

  const [mapQuery, setMapQuery] = useState<string>("");
  const [mapSrc, setMapSrc] = useState<string | null>(null);

  // Resolve company name for current query (used in render)
  const companyName =
    companies.find((c) => c.name === mapQuery.trim())?.name ??
    companies.find((c) => c.address === mapQuery.trim())?.name ??
    "";

  // Update the embedded map as the user types. Debounced to avoid rapid updates.
  useEffect(() => {
    const handler = setTimeout(() => {
      const q = mapQuery.trim();
      const qAddress= companies.find(c=>c.name===q)?.address??q;
      if (!q) {
        // empty query -> show all company maps (null means show companies list)
        setMapSrc(null);
        return;
      }
      setMapSrc(
        `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(qAddress)}`
      );
    }, 300);

    return () => clearTimeout(handler);
  }, [mapQuery, companies]);
  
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
            <CardDescription>Total Active Deals</CardDescription>
            <CardTitle className="text-2xl font-bold">{cardStats.totalActiveDeals}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription>{cardStats.activeDealsThisMonth} active deals added this month</CardDescription>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Non-Active Deals</CardDescription>
            <CardTitle className="text-2xl font-bold">{cardStats.totalNonActiveDeals}</CardTitle>
          </CardHeader>
          <CardFooter>
            <CardDescription> {cardStats.nonActiveDealsThisMonth} non-active deals added this month</CardDescription>
          </CardFooter>
        </Card>
      </div>
      <Card >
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
      <div className="grid gap-4 lg:grid-cols-3 ">
        <div className="h-full flex flex-col gap-4 lg:col-span-1">
                <Card className="flex-1 flex flex-col" >
                  <CardHeader>
                    <CardDescription>Expected Active Revenue:</CardDescription>
                    <CardTitle className="text-4xl font-bold break-words whitespace-normal my-8">
                      {formatMYRCurrency(cardStats.totalActiveRevenue)}
                    </CardTitle>
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <CardDescription className="break-words whitespace-normal">
                      {`${formatMYRCurrency(cardStats.totalActiveRevenueThisMonth)} added this month`}
                    </CardDescription>
                  </CardFooter>
                </Card>
                <Card className="flex-1 flex flex-col">
                  <CardHeader>
                    <CardDescription >Total Revenue Realized:</CardDescription>
                    <CardTitle className="text-4xl font-bold break-words whitespace-normal my-8">
                      {formatMYRCurrency(cardStats.totalRealisedRevenue)}
                    </CardTitle>
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <CardDescription className=" break-words whitespace-normal">
                      {`${formatMYRCurrency(cardStats.totalRealisedRevenueThisMonth)} added this month`}
                    </CardDescription>
                  </CardFooter>
                </Card>
          </div>
        

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card className="h-full flex flex-col">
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
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3 items-stretch ">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card className="h-full gap-4 p-3 pt-0 py-5">
            <div className="mb-3">
              <input
                aria-label="Search map"
                placeholder="Search address or place"
                className="w-full rounded-md border px-3 py-2 text-sm"
                value={mapQuery}
                onChange={(e) => setMapQuery(e.target.value)}
              />
            </div>
            <ScrollArea className="h-90 w-full">
              <div className="space-y-8">
                
                {mapSrc ? (
                  <div>
                    <h3 className="font-semibold mb-2">{companyName}</h3>
                    <iframe
                      width="100%"
                      height="300"
                      style={{ border: 0 }}
                      loading="lazy"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                      src={mapSrc}
                    />
                  </div>
                ) : (
                  <>
                      {companies.map((company) => (
                        <div key={company.id}>
                          <h3 className="font-semibold mb-2">{company.name}</h3>
                          <iframe
                            width="100%"
                            height="300"
                            style={{ border: 0 }}
                            loading="lazy"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                            src={`https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(
                              company.address ? company.address : ""
                            )}`}
                          />
                        </div>
                      ))}
                      {companies.length === 0 && (
                        <div>
                          <h3 className="font-semibold mb-2">Default Location</h3>
                          <iframe
                            width="100%"
                            height="300"
                            style={{ border: 0 }}
                            loading="lazy"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                            src={`https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(
                              "Kuala Lumpur, Malaysia"
                            )}`}
                          />
                        </div>
                      )}
                    </>
                  )}
              </div>
            </ScrollArea>
          </Card>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-1">
          <Card className="h-full ">
            <CardHeader>
              <CardTitle>Today's Events</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
                <ScrollArea className="h-90 w-full ">
                    {todayEvents.map((event)=>(
                        <div key={event.id} className="flex flex-col flex-1 py-2 border-b hover:bg-accent/90 transition-colors">
                            <div className="flex items-center gap-2">
                              <div
                                  className={cn("shrink-0 size-2 rounded-full", getEventColorClass(event.color))}
                              ></div>
                              <CardDescription>
                                  {new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </CardDescription>
                            </div>
                            <CardTitle className="text-lg font-semibold mx-4">{event.title}</CardTitle>
                        </div>
                    ))}
                </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
