"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  CalendarCurrentDate,
  CalendarMonthView,
  CalendarNextTrigger,
  CalendarPrevTrigger,
  CalendarTodayTrigger,
  CalendarViewTrigger,
  CalendarYearView,
} from "@/components/ui/full-calendar";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { CalendarEvent } from "@/components/ui/full-calendar";

export default function CalendarView({ events }: { events: CalendarEvent[] }) {

  return (
    <Card>
      <Calendar events={events}>
        <div className="flex h-dvh flex-col py-3">
          <div className="mb-6 flex items-center gap-2 px-4">
            <CalendarViewTrigger view="month" className="aria-[current=true]:bg-accent">Month</CalendarViewTrigger>
            <CalendarViewTrigger view="year" className="aria-[current=true]:bg-accent">Year</CalendarViewTrigger>

            <span className="flex-1" />
            <CalendarCurrentDate />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (typeof window !== "undefined") window.location.reload();
              }}
              aria-label="Refresh calendar"
            >
              <RefreshCw size={16} />
            </Button>
            <CalendarPrevTrigger><ChevronLeft size={20} /></CalendarPrevTrigger>
            <CalendarTodayTrigger>Today</CalendarTodayTrigger>
            <CalendarNextTrigger><ChevronRight size={20} /></CalendarNextTrigger>
          </div>

          <div className="relative flex-1 overflow-auto px-6">
            <CalendarMonthView />
            <CalendarYearView />
          </div>
        </div>
      </Calendar>
    </Card>
  );
}
