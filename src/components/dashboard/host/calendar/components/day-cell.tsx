"use client";

import { cn } from "@/lib/utils";
import { themeFor, type DayBooking } from "../utils/calendar.utils";

interface DayCellProps {
  date: Date;
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  bookings: DayBooking[];
  onSelect: (date: Date) => void;
}

/** Named chips shown from `sm` up; phones get one dot per stay instead. */
const MAX_CHIPS = 3;
const MAX_DOTS = 4;

/**
 * One day of the month grid: a white tile on the muted band. Shows the guests
 * on that day as status-tinted chips (dots on phones), with today's number
 * filled and the selected day outlined.
 */
export function DayCell({ date, inMonth, isToday, isSelected, bookings, onSelect }: DayCellProps) {
  const overflow = bookings.length - MAX_CHIPS;
  const dayName = date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const label = `${dayName}, ${
    bookings.length === 0 ? "nothing booked" : `${bookings.length} stay${bookings.length === 1 ? "" : "s"}`
  }`;

  return (
    <button
      type="button"
      onClick={() => onSelect(date)}
      aria-pressed={isSelected}
      aria-label={label}
      className={cn(
        "flex min-h-16 min-w-0 flex-col gap-1 rounded-[16px] p-1 text-left transition-[background-color,box-shadow] sm:min-h-24 sm:p-1.5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        inMonth
          ? "bg-card hover:shadow-[0_1px_2px_rgba(31,46,34,0.06),0_8px_24px_-12px_rgba(31,46,34,0.18)]"
          : "bg-transparent hover:bg-card/60",
        isSelected && "bg-card shadow-[inset_0_0_0_2px_var(--primary)]",
      )}
    >
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-medium tabular-nums",
          inMonth ? "text-foreground" : "text-muted-subtle",
          isToday && "bg-primary text-primary-foreground",
        )}
      >
        {date.getDate()}
      </span>

      {bookings.length > 0 && (
        <>
          <span className={cn("hidden flex-col gap-0.5 sm:flex", !inMonth && "opacity-60")}>
            {bookings.slice(0, MAX_CHIPS).map(({ booking, role }) => (
              <span
                key={`${booking.id}-${role}`}
                className={cn(
                  "truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-tight",
                  themeFor(booking.status).chip,
                )}
              >
                {booking.guestName ?? booking.propertyName ?? "Guest"}
              </span>
            ))}
            {overflow > 0 && (
              <span className="px-1.5 text-[11px] font-medium text-muted-foreground">+{overflow} more</span>
            )}
          </span>
          <span className={cn("flex flex-wrap gap-1 px-1 sm:hidden", !inMonth && "opacity-60")} aria-hidden>
            {bookings.slice(0, MAX_DOTS).map(({ booking, role }) => (
              <span
                key={`${booking.id}-${role}`}
                className={cn("size-1.5 rounded-full", themeFor(booking.status).dot)}
              />
            ))}
          </span>
        </>
      )}
    </button>
  );
}
