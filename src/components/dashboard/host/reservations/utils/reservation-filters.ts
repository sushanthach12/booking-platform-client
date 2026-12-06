import type { BookingQueryParams } from "@/domain/entities";
import { addDays, endOfMonth, format, startOfDay } from "date-fns";

/** The reservation lists a host can switch between. */
export type ReservationTab = "upcoming" | "requests" | "completed" | "cancelled" | "all";

/** When the stay happens. Overlap semantics: a stay counts if any night falls inside. */
export type ReservationDates = "any" | "today" | "7d" | "month";

export const RESERVATION_TABS: { value: ReservationTab; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "requests", label: "Requests" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

export const RESERVATION_DATES: { value: ReservationDates; label: string; phrase: string }[] = [
  { value: "any", label: "Any dates", phrase: "" },
  { value: "today", label: "Staying today", phrase: "today" },
  { value: "7d", label: "Next 7 days", phrase: "in the next 7 days" },
  { value: "month", label: "This month", phrase: "this month" },
];

export const DEFAULT_TAB: ReservationTab = "upcoming";

/** Narrows a URL value to a tab. */
export function isReservationTab(value: unknown): value is ReservationTab {
  return RESERVATION_TABS.some((t) => t.value === value);
}

/** Narrows a select value to a date filter. */
export function isReservationDates(value: unknown): value is ReservationDates {
  return RESERVATION_DATES.some((d) => d.value === value);
}

const ymd = (d: Date) => format(d, "yyyy-MM-dd");

function dateWindow(dates: ReservationDates, now: Date): { start?: Date; end?: Date } {
  const today = startOfDay(now);
  if (dates === "today") return { start: today, end: today };
  if (dates === "7d") return { start: today, end: addDays(today, 6) };
  if (dates === "month") return { start: new Date(today.getFullYear(), today.getMonth(), 1), end: endOfMonth(today) };
  return {};
}

/**
 * The API query for one tab and date filter. Upcoming = confirmed stays that
 * haven't ended (guests staying now included), soonest first; requests are
 * soonest first too; history lists latest first.
 */
export function queryFor(tab: ReservationTab, dates: ReservationDates, now = new Date()): BookingQueryParams {
  const { start, end } = dateWindow(dates, now);
  const soonestFirst = { sortBy: "checkInDate", sortOrder: "asc" } as const;
  const latestFirst = { sortBy: "checkInDate", sortOrder: "desc" } as const;
  const range = { startDate: start && ymd(start), endDate: end && ymd(end) };

  switch (tab) {
    case "upcoming": {
      const today = startOfDay(now);
      const from = start && start > today ? start : today;
      return { status: "confirmed", ...soonestFirst, ...range, startDate: ymd(from) };
    }
    case "requests":
      return { status: "pending", ...soonestFirst, ...range };
    case "completed":
      return { status: "completed", ...latestFirst, ...range };
    case "cancelled":
      return { status: "cancelled", ...latestFirst, ...range };
    default:
      return { ...latestFirst, ...range };
  }
}
