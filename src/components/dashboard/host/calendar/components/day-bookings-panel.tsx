"use client";

import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { BedDouble, LogIn, LogOut, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { bookingStatus } from "../../shared/booking-status";
import { ROLE_LABEL, type BookingRole, type DayBooking } from "../utils/calendar.utils";

interface DayBookingsPanelProps {
  date: Date;
  bookings: DayBooking[];
}

/** How many stays to reveal per infinite-scroll step. */
const PAGE = 10;

const ROLE_ICON: Record<BookingRole, LucideIcon> = {
  "check-in": LogIn,
  "check-out": LogOut,
  staying: BedDouble,
};

function formatShort(iso?: string) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function nights(checkIn?: string, checkOut?: string) {
  if (!checkIn || !checkOut) return null;
  const diff = Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000);
  return diff > 0 ? diff : null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Everyone arriving, staying or leaving on the selected day: guest, listing,
 * dates, status and total. Long days reveal more as the list scrolls.
 */
export function DayBookingsPanel({ date, bookings }: DayBookingsPanelProps) {
  const [visible, setVisible] = useState(PAGE);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Reveal the next page when the sentinel scrolls into view.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || bookings.length <= visible) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible((v) => Math.min(v + PAGE, bookings.length));
      },
      { root: scrollRef.current, rootMargin: "120px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [bookings.length, visible]);

  const shown = bookings.slice(0, visible);
  const hasMore = bookings.length > visible;
  const heading = date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <aside
      aria-labelledby="calendar-day-heading"
      className="flex flex-col rounded-[22px] border border-border bg-card lg:sticky lg:top-8 lg:self-start"
    >
      <div className="border-b border-border px-5 pb-4 pt-5">
        <h2 id="calendar-day-heading" className="font-display text-xl font-medium tracking-[-0.015em] text-foreground">
          {heading}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {bookings.length ? plural(bookings.length, "stay") : "Nothing booked"}
        </p>
      </div>

      <div ref={scrollRef} className="max-h-[70vh] flex-1 overflow-y-auto px-5 lg:max-h-160">
        {bookings.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-medium text-foreground">A free day</p>
            <p className="mx-auto mt-1 max-w-60 text-pretty text-sm leading-relaxed text-muted-foreground">
              No guests arrive, stay or leave. Pick another day to see its stays.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {shown.map(({ booking, role }) => {
              const status = bookingStatus(booking.status);
              const RoleIcon = ROLE_ICON[role];
              const n = nights(booking.checkIn, booking.checkOut);
              const from = formatShort(booking.checkIn);
              const to = formatShort(booking.checkOut);
              const details = [
                from && to ? `${from} – ${to}` : null,
                n ? plural(n, "night") : null,
                booking.guestCount != null ? plural(booking.guestCount, "guest") : null,
              ].filter(Boolean);

              return (
                <li key={`${booking.id}-${role}`} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-medium text-foreground">
                        {booking.guestName ?? "Guest"}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">{booking.propertyName ?? "Listing"}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-foreground">
                      <RoleIcon className="size-3.5" strokeWidth={1.75} aria-hidden />
                      {ROLE_LABEL[role]}
                    </span>
                  </div>
                  {details.length > 0 && (
                    <p className="mt-2 text-[13px] tabular-nums text-muted-foreground">{details.join(" · ")}</p>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", status.className)}>
                      {status.label}
                    </span>
                    {booking.totalAmount != null && (
                      <span className="text-[15px] font-medium tabular-nums text-foreground">
                        {formatCurrency(booking.totalAmount, booking.currency ?? "INR")}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {hasMore && (
          <div ref={sentinelRef} className="py-3 text-center text-[13px] text-muted-foreground">
            Showing {shown.length} of {bookings.length}
          </div>
        )}
      </div>
    </aside>
  );
}
