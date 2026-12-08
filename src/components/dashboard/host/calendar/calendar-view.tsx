"use client";

import { GUEST_PAGE_CLASS, GuestEmptyState, GuestPageHeader } from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, CloudOff } from "lucide-react";
import { useMemo, useState } from "react";
import { OverviewPanelHeading } from "../overview/components/overview-panel";
import { CalendarSkeleton } from "./components/calendar-skeleton";
import { DayBookingsPanel } from "./components/day-bookings-panel";
import { MonthGrid } from "./components/month-grid";
import { useCalendarBookings } from "./hooks/use-calendar-bookings";
import { buildMonthGrid, bucketByDay, isSameMonth, toKey } from "./utils/calendar.utils";

const NAV_BUTTON_CLASS = "h-9 rounded-xl shadow-none";

/**
 * Host calendar: a month of stays across every listing, with the guests on
 * each day as chips, and a side panel listing everyone arriving, staying or
 * leaving on the selected day.
 */
export function CalendarView() {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => ({ year: today.getFullYear(), month: today.getMonth() }));
  const [selectedKey, setSelectedKey] = useState(() => toKey(today));

  const { bookings, initialLoading, fetching, error, retry } = useCalendarBookings(cursor.year, cursor.month);

  const byDay = useMemo(() => bucketByDay(bookings), [bookings]);
  const grid = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor]);
  const todayKey = toKey(today);
  const selectedDate = useMemo(() => new Date(`${selectedKey}T00:00:00`), [selectedKey]);

  const monthStart = new Date(cursor.year, cursor.month, 1);
  const monthLabel = monthStart.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const monthName = monthStart.toLocaleDateString("en-IN", { month: "long" });
  const onCurrentMonth = cursor.year === today.getFullYear() && cursor.month === today.getMonth();

  const monthStayCount = useMemo(() => {
    const ids = new Set<string>();
    for (const day of grid) {
      if (!isSameMonth(day, cursor.year, cursor.month)) continue;
      for (const { booking } of byDay.get(toKey(day)) ?? []) ids.add(booking.id);
    }
    return ids.size;
  }, [grid, byDay, cursor]);

  const shiftMonth = (delta: number) =>
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToday = () => {
    setCursor({ year: today.getFullYear(), month: today.getMonth() });
    setSelectedKey(todayKey);
  };

  const summary =
    initialLoading || error
      ? undefined
      : fetching
        ? `Loading ${monthName}…`
        : monthStayCount === 0
          ? `Nothing booked in ${monthName}`
          : `${monthStayCount} stay${monthStayCount === 1 ? "" : "s"} in ${monthName}`;

  const monthNav = (
    <div className="flex items-center gap-1.5">
      <Button variant="outline" className={`${NAV_BUTTON_CLASS} px-3.5`} onClick={goToday} disabled={onCurrentMonth && selectedKey === todayKey}>
        Today
      </Button>
      <Button variant="outline" size="icon" className={`${NAV_BUTTON_CLASS} w-9`} onClick={() => shiftMonth(-1)} aria-label="Previous month">
        <ChevronLeft className="size-4" aria-hidden />
      </Button>
      <Button variant="outline" size="icon" className={`${NAV_BUTTON_CLASS} w-9`} onClick={() => shiftMonth(1)} aria-label="Next month">
        <ChevronRight className="size-4" aria-hidden />
      </Button>
    </div>
  );

  return (
    <div className={GUEST_PAGE_CLASS}>
      <div className="flex items-start gap-3">
        <SidebarToggle className="mt-1 -ml-2" />
        <div className="min-w-0 flex-1">
          <GuestPageHeader title="Calendar" summary={<span aria-live="polite">{summary}</span>} />
        </div>
      </div>

      <div className="mt-8">
        {initialLoading ? (
          <CalendarSkeleton />
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section aria-labelledby="calendar-month">
              <OverviewPanelHeading id="calendar-month" title={monthLabel} action={monthNav} />
              {error ? (
                <GuestEmptyState
                  icon={CloudOff}
                  title={`We couldn't load ${monthName}`}
                  description="The connection may have dropped. Your reservations are safe."
                  action={
                    <Button variant="outline" className="h-11 rounded-xl px-5" onClick={retry}>
                      Try again
                    </Button>
                  }
                />
              ) : (
                <MonthGrid
                  grid={grid}
                  year={cursor.year}
                  month={cursor.month}
                  todayKey={todayKey}
                  selectedKey={selectedKey}
                  byDay={byDay}
                  fetching={fetching}
                  onSelect={setSelectedKey}
                />
              )}
            </section>

            {!error && (
              // Keyed by day so the reveal count and scroll position reset.
              <DayBookingsPanel key={selectedKey} date={selectedDate} bookings={byDay.get(selectedKey) ?? []} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
