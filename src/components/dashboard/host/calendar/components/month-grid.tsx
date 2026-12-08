"use client";

import { cn } from "@/lib/utils";
import { bookingStatus } from "../../shared/booking-status";
import { isSameMonth, STATUS_THEME, toKey, WEEKDAYS, type DayBooking } from "../utils/calendar.utils";
import { DayCell } from "./day-cell";

interface MonthGridProps {
  grid: Date[];
  year: number;
  month: number;
  todayKey: string;
  selectedKey: string;
  byDay: Map<string, DayBooking[]>;
  /** Dims the days while a not-yet-cached month loads. */
  fetching: boolean;
  onSelect: (key: string) => void;
}

/** Statuses in the legend; declined shares cancelled's colour, so it's folded in. */
const LEGEND = [
  { key: "confirmed", label: bookingStatus("confirmed").label },
  { key: "pending", label: bookingStatus("pending").label },
  { key: "completed", label: bookingStatus("completed").label },
  { key: "cancelled", label: "Cancelled or declined" },
];

/**
 * Six-week month grid as white day tiles on one muted band (band 22px =
 * tile 16px + 6px padding), with a status legend under it.
 */
export function MonthGrid({ grid, year, month, todayKey, selectedKey, byDay, fetching, onSelect }: MonthGridProps) {
  return (
    <>
      <div className="rounded-[22px] bg-background-muted p-1.5" aria-busy={fetching}>
        <div className="grid grid-cols-7 gap-1.5 pb-2 pt-1.5" aria-hidden>
          {WEEKDAYS.map((d) => (
            <span key={d} className="text-center text-xs font-medium text-muted-foreground">
              <span className="sm:hidden">{d.charAt(0)}</span>
              <span className="hidden sm:inline">{d}</span>
            </span>
          ))}
        </div>
        <div className={cn("grid grid-cols-7 gap-1.5 transition-opacity", fetching && "opacity-50")}>
          {grid.map((day) => {
            const key = toKey(day);
            return (
              <DayCell
                key={key}
                date={day}
                inMonth={isSameMonth(day, year, month)}
                isToday={key === todayKey}
                isSelected={key === selectedKey}
                bookings={byDay.get(key) ?? []}
                onSelect={() => onSelect(key)}
              />
            );
          })}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
        {LEGEND.map((l) => (
          <li key={l.key} className="flex items-center gap-2">
            <span className={cn("size-2 rounded-full", STATUS_THEME[l.key].dot)} aria-hidden />
            {l.label}
          </li>
        ))}
      </ul>
    </>
  );
}
