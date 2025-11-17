"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Locale,
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInMinutes,
  format,
  getMonth,
  isSameDay,
  isSameHour,
  isSameMonth,
  isToday,
  setHours,
  setMonth,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import {
  ReactNode,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useState,
  useRef,
  useEffect,
  KeyboardEvent,
} from "react";
import { Popover, PopoverTrigger, PopoverContent } from "./popover";
import { ScrollArea } from "@/components/ui/scroll-area";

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

type View = "day" | "week" | "month" | "year";

type ContextType = {
  view: View;
  setView: (view: View) => void;
  date: Date;
  setDate: (date: Date) => void;
  events: CalendarEvent[];
  locale: Locale;
  setEvents: (date: CalendarEvent[]) => void;
  onChangeView?: (view: View) => void;
  onEventClick?: (event: CalendarEvent) => void;
  today: Date;
};

const Context = createContext<ContextType>({} as ContextType);

export type CalendarEvent = {
  id: string;
  start: Date;
  end: Date;
  title: string;
  color: string;
};

type CalendarProps = {
  children: ReactNode;
  defaultDate?: Date;
  events?: CalendarEvent[];
  view?: View;
  locale?: Locale;
  onChangeView?: (view: View) => void;
  onEventClick?: (event: CalendarEvent) => void;
};

const Calendar = ({
  children,
  defaultDate = new Date(),
  locale = enUS,
  view: _defaultMode = "month",
  onEventClick,
  events: defaultEvents = [],
  onChangeView,
}: CalendarProps) => {
  const [view, setView] = useState<View>(_defaultMode);
  const [date, setDate] = useState(defaultDate);
  const [events, setEvents] = useState<CalendarEvent[]>(defaultEvents);
  const [today] = useState<Date>(new Date());

  return (
    <Context.Provider
      value={{
        view,
        setView,
        date,
        setDate,
        events,
        setEvents,
        locale,
        onEventClick,
        onChangeView,
        today: today || date,
      }}
    >
      {children}
    </Context.Provider>
  );
};

export const useCalendar = () => useContext(Context);

const CalendarViewTrigger = forwardRef<
  HTMLButtonElement,
  React.HTMLAttributes<HTMLButtonElement> & {
    view: View;
  }
>(({ children, view, ...props }, ref) => {
  const { view: currentView, setView, onChangeView } = useCalendar();

  return (
    <Button
      aria-current={currentView === view}
      size="sm"
      variant="ghost"
      ref={ref}
      {...props}
      onClick={() => {
        setView(view);
        onChangeView?.(view);
      }}
    >
      {children}
    </Button>
  );
});
CalendarViewTrigger.displayName = "CalendarViewTrigger";

const EventGroup = ({ events, hour }: { events: CalendarEvent[]; hour: Date }) => {
  const { onEventClick } = useCalendar();
  return (
    <div className="h-20 border-t last:border-b">
      {events
        .filter((event) => isSameHour(event.start, hour))
        .map((event) => {
          const hoursDifference = differenceInMinutes(event.end, event.start) / 60;
          const startPosition = event.start.getMinutes() / 60;

          return (
                  <Popover key={event.id}>
                    <PopoverTrigger asChild>
                        <div
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
                            if (e.key === "Enter" || e.key === " ") onEventClick?.(event);
                          }}
                          className="flex items-center gap-1 rounded px-1 text-sm cursor-pointer focus:outline-none"
                          aria-label={`Event ${event.title} on ${format(event.start, "dd MMM yyyy")}`}
                        >
                        <div
                          className={cn("shrink-0 size-2 rounded-full", getEventColorClass(event.color))}
                        ></div>
                        <span className="flex-1 truncate">{event.title}</span>
                        <time className="text-muted-foreground/50 text-xs tabular-nums">
                          {format(event.start, "HH:mm")}
                        </time>
                      </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 h-30">
                      <div>
                        <div className={cn("shrink-0 size-2 rounded-full mb-2", getEventColorClass(event.color))}></div>
                        <h4 className="text-sm font-semibold">{event.title}</h4>

                        <div className="mt-3 flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">Start Date:</span>
                          <span className="text-sm text-gray-800 font-medium">
                            {format(event.start, "PPP p")}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">End Date:</span>
                          <span className="text-sm text-gray-800 font-medium">
                            {format(event.end, "PPP p")}
                          </span>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
          );
        })}
    </div>
  );
};

const CalendarDayView = () => {
  const { view, events, date } = useCalendar();

  if (view !== "day") return null;

  const hours = [...Array(24)].map((_, i) => setHours(date, i));

  return (
    <div className="relative flex h-full overflow-auto pt-2">
      <TimeTable />
      <div className="flex-1">
        {hours.map((hour) => (
          <EventGroup key={hour.toString()} hour={hour} events={events} />
        ))}
      </div>
    </div>
  );
};

const CalendarWeekView = () => {
  const { view, date, locale, events } = useCalendar();

  const weekDates = useMemo(() => {
    const start = startOfWeek(date, { weekStartsOn: 0 });
    const weekDates = [];

    for (let i = 0; i < 7; i++) {
      const day = addDays(start, i);
      const hours = [...Array(24)].map((_, i) => setHours(day, i));
      weekDates.push(hours);
    }

    return weekDates;
  }, [date]);

  const headerDays = useMemo(() => {
    const daysOfWeek = [];
    for (let i = 0; i < 7; i++) {
      const result = addDays(startOfWeek(date, { weekStartsOn: 0 }), i);
      daysOfWeek.push(result);
    }
    return daysOfWeek;
  }, [date]);

  if (view !== "week") return null;

  return (
    <div className="relative flex h-full flex-col overflow-auto">
      <div className="bg-card sticky top-0 z-10 mb-3 flex border-b">
        <div className="w-12"></div>
        {headerDays.map((date, i) => (
          <div
            key={date.toString()}
            className={cn(
              "text-muted-foreground flex flex-1 items-center justify-center gap-1 pb-2 text-center text-sm",
              [0, 6].includes(i) && "text-muted-foreground/50",
            )}
          >
            {format(date, "E", { locale })}
            <span
              className={cn(
                "grid h-6 place-content-center",
                isToday(date) && "bg-primary text-primary-foreground size-6 rounded-full",
              )}
            >
              {format(date, "d")}
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-1">
        <div className="w-fit">
          <TimeTable />
        </div>
        <div className="grid flex-1 grid-cols-7">
          {weekDates.map((hours, i) => {
            return (
              <div
                className={cn(
                  "text-muted-foreground h-full border-l text-sm first:border-l-0",
                  [0, 6].includes(i) && "bg-muted/50",
                )}
                key={hours[0].toString()}
              >
                {hours.map((hour) => (
                  <EventGroup key={hour.toString()} hour={hour} events={events} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const CalendarMonthView = () => {
  const { date, view, events, locale, onEventClick } = useCalendar();

  const monthDates = useMemo(() => getDaysInMonth(date), [date]);
  const weekDays = useMemo(() => generateWeekdays(locale), [locale]);

  if (view !== "month") return null;

  return (
    
    <div className="flex h-full flex-col">
      <div className="bg-background sticky top-0 grid grid-cols-7 gap-px border-b">
        {weekDays.map((day, i) => (
          <div
            key={day}
            className={cn(
              "text-muted-foreground mb-2 pr-2 text-right text-sm",
              [0, 6].includes(i) && "text-muted-foreground/50"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="-mt-px grid flex-1 auto-rows-fr grid-cols-7 gap-px overflow-hidden p-px">
        {monthDates.map((_date) => {
          const currentEvents = events.filter((event) =>
            isSameDay(event.start, _date)
          );
         
              const longestTitleLength = currentEvents.reduce((max, e) => Math.max(max, (e.title || "").length), 0);
              const charPx = 8; 
              const extraPadding = 88; 
              const maxWidthCap = 560;
              const minWidth = 160; 
              const computedWidth = Math.min(Math.max(minWidth, longestTitleLength * charPx + extraPadding), maxWidthCap);

              const scrollMax = 200; 
              const scrollThreshold = 6;
              const shouldScroll = currentEvents.length >= scrollThreshold;
  
          return (
            <div
              className={cn(
                "text-muted-foreground ring-border overflow-auto p-2 text-sm ring-1",
                !isSameMonth(date, _date) && "text-muted-foreground/50"
              )}
              key={_date.toString()}
            >
              <span
                className={cn(
                  "sticky top-0 mb-1 grid size-6 place-items-center rounded-full",
                  isToday(_date) && "bg-primary text-primary-foreground"
                )}
              >
                {format(_date, "d")}
              </span>

              <div>
                {currentEvents.length < 3 ? (
                  currentEvents.map((event) => (
                    <Popover key={event.id}>
                      <PopoverTrigger asChild>
                        <div
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ")
                              onEventClick?.(event);
                          }}
                          className="flex items-center gap-1 rounded px-1 text-sm cursor-pointer hover:bg-gray-200 focus:outline-none"
                        >
                          <div
                            className={cn(
                              "shrink-0 size-2 rounded-full",
                              getEventColorClass(event.color)
                            )}
                          ></div>

                          <span className="flex-1 truncate">
                            {event.title}
                          </span>

                          <time className="text-muted-foreground/50 text-xs tabular-nums">
                            {format(event.start, "HH:mm")}
                          </time>
                        </div>
                      </PopoverTrigger>

                      <PopoverContent className="w-80 h-40">
                        <div>
                          <h4 className="text-sm font-semibold">
                            {event.title}
                          </h4>

                          <div className="mt-3 flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground">
                              Start Date:
                            </span>
                            <span className="text-sm text-gray-800 font-medium">
                              {format(event.start, "PPP p")}
                            </span>
                          </div>

                          <div className="mt-2 flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground">
                              End Date:
                            </span>
                            <span className="text-sm text-gray-800 font-medium">
                              {format(event.end, "PPP p")}
                            </span>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  ))
                ) : (
                  <>
                    <Popover>
                      <PopoverTrigger asChild>
                        <div
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ")
                              onEventClick?.(currentEvents[0]);
                          }}
                          className="flex items-center gap-1 rounded px-1 text-sm cursor-pointer hover:bg-gray-200 focus:outline-none"
                        >
                          <div
                            className={cn(
                              "shrink-0 size-2 rounded-full",
                              getEventColorClass(currentEvents[0].color)
                            )}
                          ></div>

                          <span className="flex-1 truncate">
                            {currentEvents[0].title}
                          </span>

                          <time className="text-muted-foreground/50 text-xs tabular-nums">
                            {format(currentEvents[0].start, "HH:mm")}
                          </time>
                        </div>
                      </PopoverTrigger>

                      <PopoverContent className="w-80 h-40">
                        <div>
                          <h4 className="text-sm font-semibold">
                            {currentEvents[0].title}
                          </h4>
                          <div className="mt-3 flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground">Start Date:</span>
                            <span className="text-sm text-gray-800 font-medium">
                              {format(currentEvents[0].start, "PPP p")}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground">End Date:</span>
                            <span className="text-sm text-gray-800 font-medium">
                              {format(currentEvents[0].end, "PPP p")}
                            </span>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>

                    <Popover>
                      <PopoverTrigger asChild>
                        <div
                          role="button"
                          tabIndex={0}
                          className="flex items-center gap-1 rounded px-1 text-sm cursor-pointer hover:bg-gray-200 focus:outline-none font-bold text-blue-350"
                        >
                          {currentEvents.length} events
                        </div>
                      </PopoverTrigger>

                      <PopoverContent style={{ width: `${computedWidth}px` }}>
                        <ScrollArea style={shouldScroll ? { height: `${scrollMax}px` } : undefined} className="w-full pr-2">
                          <div className="space-y-1 p-1">
                            {currentEvents.map((event) => (
                            <Popover key={event.id}>
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onEventClick?.(event);
                                  }}
                                  className="w-full text-left rounded px-2 py-1 hover:bg-gray-400/30 focus:outline-none"
                                  aria-label={`Open ${event.title}`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <div
                                          className={cn("shrink-0 size-2 rounded-full", getEventColorClass(event.color))}
                                        ></div>
                                      <span className="truncate text-sm">{event.title}</span>
                                    </div>
                                    <time className="text-muted-foreground text-xs ml-2">{format(event.start, "HH:mm")}</time>
                                  </div>
                                </button>
                              </PopoverTrigger>
                              <PopoverContent className="w-64">
                                <div>
                                  <h5 className="text-sm font-semibold">{event.title}</h5>
                                  <div className="mt-3 flex flex-col gap-1">
                                    <span className="text-xs text-muted-foreground">Start Date:</span>
                                    <span className="text-sm text-gray-800 font-medium">
                                      {format(event.start, "PPP p")}
                                    </span>
                                  </div>

                                  <div className="mt-2 flex flex-col gap-1">
                                    <span className="text-xs text-muted-foreground">End Date:</span>
                                    <span className="text-sm text-gray-800 font-medium">
                                      {format(event.end, "PPP p")}
                                    </span>
                                  </div>
                                </div>
                              </PopoverContent>
                            </Popover>
                          ))}
                          </div>
                        </ScrollArea>
                      </PopoverContent>
                    </Popover>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


const CalendarYearView = () => {
  const { view, date, today, locale, events, onEventClick } = useCalendar();

  const months = useMemo(() => {
    if (!view) {
      return [];
    }

    return Array.from({ length: 12 }).map((_, i) => {
      return getDaysInMonth(setMonth(date, i));
    });
  }, [date, view]);

  const weekDays = useMemo(() => generateWeekdays(locale), [locale]);

  if (view !== "year") return null;

  return (
    <div className="grid h-full grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-10 overflow-auto">
      {months.map((days, i) => (
        <div key={days[0].toString()}>
          <span className="text-xl">{i + 1}</span>

          <div className="my-5 grid grid-cols-7 gap-2">
            {weekDays.map((day) => (
              <div key={day} className="text-muted-foreground text-center text-xs">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-x-2 text-center text-xs tabular-nums">
            {days.map((_date) => {
              const dayEvents = events.filter((e) => isSameDay(e.start, _date));
              const firstColor = dayEvents[0]?.color;
              const circleClass = getEventColorClass(firstColor);
              const longestTitleLength = dayEvents.reduce((max, e) => Math.max(max, (e.title || "").length), 0);
         
              const charPx = 8; 
              const extraPadding = 88; 
              const maxWidthCap = 560; 
              const minWidth = 160; 
              const computedWidth = Math.min(Math.max(minWidth, longestTitleLength * charPx + extraPadding), maxWidthCap);

              const scrollMax = 200; 
              const scrollThreshold = 6;
              const shouldScroll = dayEvents.length >= scrollThreshold;
              return (
                <div key={_date.toString()} className={cn(getMonth(_date) !== i && "text-muted-foreground")}>
                  {dayEvents.length ? (
                    <Popover>
                      <PopoverTrigger asChild>
                        <div
                          className={cn(
                            "grid aspect-square size-full place-content-center tabular-nums transition-colors",
                            !today || !isSameDay(today, _date)
                              ? "hover:bg-muted/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-md cursor-pointer"
                              : "cursor-pointer",
                          )}
                        >
                          <span
                            className={cn(
                              "inline-grid place-items-center w-5 h-5 sm:w-5 sm:h-5 md:w-5.3 md:h-5.3 rounded-full",
                              today && isSameDay(today, _date) && getMonth(_date) === i
                                ? "bg-primary text-primary-foreground ring-1 ring-primary" 
                                : dayEvents.length
                                ? circleClass
                                : "bg-transparent",
                            )}
                          >
                            <span className={cn(dayEvents.length ? "text-[10px] sm:text-xs md:text-sm font-medium" : "")}>{format(_date, "d")}</span>
                          </span>

                        </div>
                      </PopoverTrigger>
                      
                      <PopoverContent style={{ width: `${computedWidth}px` }}>
                        
                        <ScrollArea style={shouldScroll ? { height: `${scrollMax}px` } : undefined} className="w-full pr-2">
                          <div className="space-y-1 p-1">
                            {dayEvents.map((event) => (
                            <Popover key={event.id}>
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onEventClick?.(event);
                                  }}
                                  className="w-full text-left rounded px-2 py-1 hover:bg-gray-400/30 focus:outline-none"
                                  aria-label={`Open ${event.title}`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <div
                                          className={cn("shrink-0 size-2 rounded-full", getEventColorClass(event.color))}
                                        ></div>
                                      <span className="truncate text-sm">{event.title}</span>
                                    </div>
                                    <time className="text-muted-foreground text-xs ml-2">{format(event.start, "HH:mm")}</time>
                                  </div>
                                </button>
                              </PopoverTrigger>
                              <PopoverContent className="w-64">
                                <div>
                                  <h5 className="text-sm font-semibold">{event.title}</h5>
                                  <div className="mt-3 flex flex-col gap-1">
                                    <span className="text-xs text-muted-foreground">Start Date:</span>
                                    <span className="text-sm text-gray-800 font-medium">
                                      {format(event.start, "PPP p")}
                                    </span>
                                  </div>

                                  <div className="mt-2 flex flex-col gap-1">
                                    <span className="text-xs text-muted-foreground">End Date:</span>
                                    <span className="text-sm text-gray-800 font-medium">
                                      {format(event.end, "PPP p")}
                                    </span>
                                  </div>
                                </div>
                              </PopoverContent>
                            </Popover>
                          ))}
                          </div>
                        </ScrollArea>
                      </PopoverContent>
                    </Popover>
                  ) : (
                    <div
                      className={cn(
                        "grid aspect-square size-full place-content-center tabular-nums",
                        today && isSameDay(today, _date) && getMonth(_date) === i && "bg-primary text-primary-foreground rounded-full",
                        (!today || !isSameDay(today, _date) ? "hover:bg-muted/10 hover:rounded-md" : ""),
                      )}
                    >
                      <span className={cn("inline-grid place-items-center w-7 h-7 rounded-full", dayEvents.length ? circleClass : "")}> 
                        <span className={cn(dayEvents.length ? "text-xs font-medium" : "")}>{format(_date, "d")}</span>
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

const CalendarNextTrigger = forwardRef<HTMLButtonElement, React.HTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { date, setDate, view } = useCalendar();

    const next = useCallback(() => {
      if (view === "day") {
        setDate(addDays(date, 1));
      } else if (view === "week") {
        setDate(addWeeks(date, 1));
      } else if (view === "month") {
        setDate(addMonths(date, 1));
      } else if (view === "year") {
        setDate(addYears(date, 1));
      }
    }, [date, view, setDate]);

    return (
      <Button
        size="icon"
        variant="outline"
        ref={ref}
        {...props}
        onClick={(e) => {
          next();
          onClick?.(e);
        }}
      >
        {children}
      </Button>
    );
  },
);
CalendarNextTrigger.displayName = "CalendarNextTrigger";

const CalendarPrevTrigger = forwardRef<HTMLButtonElement, React.HTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { date, setDate, view } = useCalendar();

    const prev = useCallback(() => {
      if (view === "day") {
        setDate(subDays(date, 1));
      } else if (view === "week") {
        setDate(subWeeks(date, 1));
      } else if (view === "month") {
        setDate(subMonths(date, 1));
      } else if (view === "year") {
        setDate(subYears(date, 1));
      }
    }, [date, view, setDate]);

    return (
      <Button
        size="icon"
        variant="outline"
        ref={ref}
        {...props}
        onClick={(e) => {
          prev();
          onClick?.(e);
        }}
      >
        {children}
      </Button>
    );
  },
);
CalendarPrevTrigger.displayName = "CalendarPrevTrigger";

const CalendarTodayTrigger = forwardRef<HTMLButtonElement, React.HTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { setDate, today } = useCalendar();

    const jumpToToday = useCallback(() => {
      setDate(today);
    }, [today, setDate]);

    return (
      <Button
        variant="outline"
        ref={ref}
        {...props}
        onClick={(e) => {
          jumpToToday();
          onClick?.(e);
        }}
      >
        {children}
      </Button>
    );
  },
);
CalendarTodayTrigger.displayName = "CalendarTodayTrigger";

const CalendarCurrentDate = () => {
  const { date, view } = useCalendar();

  return (
    <time dateTime={date.toISOString()} className="tabular-nums">
      {format(date, view === "day" ? "dd MMMM yyyy" : "MMMM yyyy")}
    </time>
  );
};

const TimeTable = () => {
  const [now] = useState<Date>(new Date());

  return (
    <div className="w-12 pr-2">
      {Array.from(Array(25).keys()).map((hour) => {
        return (
          <div
            className="text-muted-foreground/50 relative h-20 text-right text-xs last:h-0"
            key={hour}
          >
            {now && now.getHours() === hour && (
              <div
                className="z- absolute left-full h-[2px] w-dvw translate-x-2 bg-red-500"
                style={{
                  top: `${(now.getMinutes() / 60) * 100}%`,
                }}
              >
                <div className="absolute top-1/2 left-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500"></div>
              </div>
            )}
            <p className="top-0 -translate-y-1/2">{hour === 24 ? 0 : hour}:00</p>
          </div>
        );
      })}
    </div>
  );
};

const getDaysInMonth = (date: Date) => {
  const startOfMonthDate = startOfMonth(date);
  const startOfWeekForMonth = startOfWeek(startOfMonthDate, {
    weekStartsOn: 0,
  });

  let currentDate = startOfWeekForMonth;
  const calendar = [];

  while (calendar.length < 42) {
    calendar.push(new Date(currentDate));
    currentDate = addDays(currentDate, 1);
  }

  return calendar;
};

const generateWeekdays = (locale: Locale) => {
  const daysOfWeek = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(startOfWeek(new Date(), { weekStartsOn: 0 }), i);
    daysOfWeek.push(format(date, "EEEEEE", { locale }));
  }
  return daysOfWeek;
};

export {
  Calendar,
  CalendarCurrentDate,
  CalendarDayView,
  CalendarMonthView,
  CalendarNextTrigger,
  CalendarPrevTrigger,
  CalendarTodayTrigger,
  CalendarViewTrigger,
  CalendarWeekView,
  CalendarYearView,
};
