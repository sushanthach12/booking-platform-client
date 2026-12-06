import type { HostBookingSummary } from "@/domain/entities";
import {
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";

/** Bookings that bring in money: confirmed (upcoming or in progress) and completed stays. */
export function isEarning(booking: HostBookingSummary): boolean {
  return booking.status === "confirmed" || booking.status === "completed";
}

function parseDay(iso?: string): Date | null {
  if (!iso) return null;
  const date = parseISO(iso);
  return isValid(date) ? date : null;
}

/** Nights between check-in and check-out; 0 when either date is missing. */
export function nightsOf(booking: HostBookingSummary): number {
  const checkIn = parseDay(booking.checkIn);
  const checkOut = parseDay(booking.checkOut);
  if (!checkIn || !checkOut) return 0;
  return Math.max(0, differenceInCalendarDays(checkOut, checkIn));
}

/** Confirmed or pending stays that start today or later. */
export function upcomingCount(
  bookings: HostBookingSummary[],
  today = new Date(),
): number {
  const start = startOfDay(today);
  return bookings.filter((b) => {
    const checkIn = parseDay(b.checkIn);
    return (
      checkIn != null &&
      checkIn >= start &&
      (b.status === "confirmed" || b.status === "pending")
    );
  }).length;
}

/** Total of every earning booking, all time. */
export function totalEarned(bookings: HostBookingSummary[]): number {
  return bookings
    .filter(isEarning)
    .reduce((sum, b) => sum + (b.totalAmount ?? 0), 0);
}

export interface MonthPoint {
  /** "Dec" */
  label: string;
  /** "December 2026", for tooltips and the table view. */
  fullLabel: string;
  earned: number;
  nights: number;
  current: boolean;
}

/**
 * Earnings and nights per month for the last `months` calendar months
 * (oldest first, ending with the current month), bucketed by check-in date.
 */
export function monthlyPerformance(
  bookings: HostBookingSummary[],
  months = 6,
  today = new Date(),
): MonthPoint[] {
  const thisMonth = startOfMonth(today);
  const points: MonthPoint[] = [];
  const index = new Map<string, number>();
  for (let i = months - 1; i >= 0; i--) {
    const month = subMonths(thisMonth, i);
    index.set(format(month, "yyyy-MM"), points.length);
    points.push({
      label: format(month, "MMM"),
      fullLabel: format(month, "MMMM yyyy"),
      earned: 0,
      nights: 0,
      current: i === 0,
    });
  }
  for (const booking of bookings) {
    if (!isEarning(booking)) continue;
    const checkIn = parseDay(booking.checkIn);
    if (!checkIn) continue;
    const i = index.get(format(checkIn, "yyyy-MM"));
    if (i == null) continue;
    points[i].earned += booking.totalAmount ?? 0;
    points[i].nights += nightsOf(booking);
  }
  return points;
}
