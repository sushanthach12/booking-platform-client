import type { HostBookingSummary } from "@/domain/entities";
import { differenceInCalendarDays, format, isValid, parseISO, startOfDay } from "date-fns";

/** A YYYY-MM-DD (or ISO) date as a local calendar day; null when missing or invalid. */
export function parseDay(iso?: string): Date | null {
  if (!iso) return null;
  const d = parseISO(iso.slice(0, 10));
  return isValid(d) ? d : null;
}

/** Where a stay sits relative to today. */
export function stayPhase(b: HostBookingSummary, now = new Date()): "future" | "now" | "ended" | "unknown" {
  const start = parseDay(b.checkIn);
  const end = parseDay(b.checkOut);
  if (!start || !end) return "unknown";
  const today = startOfDay(now);
  if (end < today) return "ended";
  if (start > today) return "future";
  return "now";
}

/** "12 – 15 Dec", "28 Dec – 2 Jan 2027"; the year shows when it isn't this year. */
export function stayRange(b: HostBookingSummary, now = new Date()): string {
  const a = parseDay(b.checkIn);
  const z = parseDay(b.checkOut);
  if (!a || !z) return "Dates not set";
  const thisYear = z.getFullYear() === now.getFullYear() && a.getFullYear() === now.getFullYear();
  const end = format(z, thisYear ? "d MMM" : "d MMM yyyy");
  if (a.getFullYear() !== z.getFullYear()) return `${format(a, "d MMM yyyy")} – ${end}`;
  if (a.getMonth() === z.getMonth()) return `${format(a, "d")} – ${end}`;
  return `${format(a, "d MMM")} – ${end}`;
}

/** Nights between check-in and check-out; 0 when unknown. */
export function stayNights(b: HostBookingSummary): number {
  const a = parseDay(b.checkIn);
  const z = parseDay(b.checkOut);
  return a && z ? Math.max(0, differenceInCalendarDays(z, a)) : 0;
}

/**
 * A short "when" for live stays and requests: "Arrives today", "Staying now",
 * "Leaves today", "In 4 days". Null for history, or when it's weeks away.
 */
export function stayTiming(b: HostBookingSummary, now = new Date()): string | null {
  if (b.status !== "confirmed" && b.status !== "pending") return null;
  const a = parseDay(b.checkIn);
  const z = parseDay(b.checkOut);
  if (!a || !z) return null;
  const today = startOfDay(now);
  const untilStart = differenceInCalendarDays(a, today);
  if (untilStart === 0) return "Arrives today";
  if (untilStart === 1) return "Arrives tomorrow";
  if (untilStart > 1) return untilStart <= 30 ? `In ${untilStart} days` : null;
  const untilEnd = differenceInCalendarDays(z, today);
  if (untilEnd === 0) return "Leaves today";
  if (untilEnd > 0) return "Staying now";
  return null;
}
