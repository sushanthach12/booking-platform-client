import type { HostBookingSummary, HostListingSummary } from "@/domain/entities";
import {
  addDays,
  differenceInCalendarDays,
  isValid,
  max as latest,
  min as earliest,
  parseISO,
  startOfDay,
} from "date-fns";
import { listingState } from "../../listings/components/listing-status-pill";
import { isEarning, nightsOf } from "../../listings/utils/listing-stats";
import type { DayRange } from "./overview-period";

export interface PeriodTotals {
  /** Money from confirmed and completed stays, pro-rated to the nights inside the range. */
  earned: number;
  /** Nights booked inside the range. */
  nights: number;
}

export interface UpcomingEvent {
  id: string;
  type: "check-in" | "check-out";
  date: Date;
  guestName: string;
  propertyName: string;
}

function day(iso?: string): Date | null {
  if (!iso) return null;
  const d = parseISO(iso);
  return isValid(d) ? startOfDay(d) : null;
}

/** Nights of a stay that fall inside the range (checkout day excluded). */
function nightsInside(b: HostBookingSummary, range: DayRange): number {
  const checkIn = day(b.checkIn);
  const checkOut = day(b.checkOut);
  if (!checkIn || !checkOut) return 0;
  const from = latest([checkIn, range.start]);
  const to = earliest([checkOut, range.end]);
  return Math.max(0, differenceInCalendarDays(to, from));
}

/** Earnings and nights for a range; `null` range means all time. */
export function totalsFor(bookings: HostBookingSummary[], range: DayRange | null): PeriodTotals {
  let earned = 0;
  let nights = 0;
  for (const b of bookings) {
    if (!isEarning(b)) continue;
    const all = nightsOf(b);
    const inside = range ? nightsInside(b, range) : all;
    if (inside === 0) continue;
    nights += inside;
    earned += all > 0 ? ((b.totalAmount ?? 0) * inside) / all : 0;
  }
  return { earned, nights };
}

/** Share of available nights that were booked, 0–1; `null` when it can't be measured. */
export function occupancy(nights: number, liveListings: number, range: DayRange | null): number | null {
  if (!range || liveListings === 0) return null;
  const available = liveListings * differenceInCalendarDays(range.end, range.start);
  return available > 0 ? Math.min(1, nights / available) : null;
}

/** Bookings whose stay overlaps the range, latest check-in first. */
export function bookingsIn(bookings: HostBookingSummary[], range: DayRange | null): HostBookingSummary[] {
  const time = (b: HostBookingSummary) => day(b.checkIn)?.getTime() ?? 0;
  return bookings
    .filter((b) => {
      if (!range) return true;
      const checkIn = day(b.checkIn);
      const checkOut = day(b.checkOut) ?? checkIn;
      return checkIn != null && checkOut != null && checkIn < range.end && checkOut >= range.start;
    })
    .sort((a, b) => time(b) - time(a));
}

/** Arrivals and departures of confirmed or pending stays in the next `days` days. */
export function upcomingEvents(bookings: HostBookingSummary[], days = 7, today = new Date()): UpcomingEvent[] {
  const start = startOfDay(today);
  const end = addDays(start, days);
  const events: UpcomingEvent[] = [];
  for (const b of bookings) {
    if (b.status !== "confirmed" && b.status !== "pending") continue;
    for (const [type, iso] of [["check-in", b.checkIn], ["check-out", b.checkOut]] as const) {
      const date = day(iso);
      if (date && date >= start && date < end) {
        events.push({
          id: `${b.id}-${type}`,
          type,
          date,
          guestName: b.guestName ?? "A guest",
          propertyName: b.propertyName ?? "your listing",
        });
      }
    }
  }
  return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** How many listings are live, paused and unfinished. */
export function listingCounts(listings: HostListingSummary[]) {
  const counts = { live: 0, paused: 0, draft: 0 };
  for (const l of listings) counts[listingState(l.status)] += 1;
  return counts;
}

/** Review-weighted average rating across listings, with the review total. */
export function overallRating(listings: HostListingSummary[]): { rating: number | null; reviews: number } {
  let weighted = 0;
  let reviews = 0;
  for (const l of listings) {
    if (!l.rating || !l.reviewCount) continue;
    weighted += l.rating * l.reviewCount;
    reviews += l.reviewCount;
  }
  return { rating: reviews > 0 ? weighted / reviews : null, reviews };
}
