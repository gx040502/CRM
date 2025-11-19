"use client";

import { Button } from "@/components/ui/button";
import {
  Calendar,
  CalendarCurrentDate,
  CalendarEvent,
  CalendarMonthView,
  CalendarNextTrigger,
  CalendarPrevTrigger,
  CalendarTodayTrigger,
  CalendarViewTrigger,
  CalendarYearView,
} from "@/components/ui/full-calendar";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CalendarView({ events }: { events: CalendarEvent[] }) {
  const router = useRouter();

  console.log("Rendering CalendarView with events:", events);
  return (
    <div className="flex flex-1 flex-col gap-4 px-4">
      <Calendar events={events}>
        <div className="flex h-dvh flex-col py-3">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <CalendarViewTrigger view="month" className="aria-[current=true]:bg-accent">
                Month
              </CalendarViewTrigger>
              <CalendarViewTrigger view="year" className="aria-[current=true]:bg-accent">
                Year
              </CalendarViewTrigger>
            </div>
            <div className="flex items-center gap-2">
              <CalendarCurrentDate />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.refresh()}
                aria-label="Refresh calendar"
              >
                <RefreshCw size={16} />
              </Button>
              <CalendarPrevTrigger>
                <ChevronLeft size={20} />
              </CalendarPrevTrigger>
              <CalendarTodayTrigger>Today</CalendarTodayTrigger>
              <CalendarNextTrigger>
                <ChevronRight size={20} />
              </CalendarNextTrigger>
            </div>
          </div>
          <div className="relative mt-4 flex-1 overflow-auto">
            <CalendarMonthView />
            <CalendarYearView />
          </div>
        </div>
      </Calendar>
    </div>
  );
}
