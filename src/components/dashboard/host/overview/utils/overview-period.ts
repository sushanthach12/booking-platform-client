import {
  addDays,
  addMonths,
  addYears,
  differenceInCalendarDays,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from "date-fns";

export type OverviewPeriod = "month" | "30d" | "90d" | "year" | "all";

/** A half-open day range: `start` is included, `end` is not. */
export interface DayRange {
  start: Date;
  end: Date;
}

export const OVERVIEW_PERIODS: { value: OverviewPeriod; label: string; previous: string }[] = [
  { value: "month", label: "This month", previous: "last month" },
  { value: "30d", label: "Last 30 days", previous: "the 30 days before" },
  { value: "90d", label: "Last 90 days", previous: "the 90 days before" },
  { value: "year", label: "This year", previous: "last year" },
  { value: "all", label: "All time", previous: "" },
];

export const DEFAULT_PERIOD: OverviewPeriod = "month";

/** True when `value` names one of the periods above. */
export function isOverviewPeriod(value: string): value is OverviewPeriod {
  return OVERVIEW_PERIODS.some((p) => p.value === value);
}

/** The days a period covers; `null` for all time. Months and years run to their end. */
export function periodRange(period: OverviewPeriod, today = new Date()): DayRange | null {
  const day = startOfDay(today);
  switch (period) {
    case "month":
      return { start: startOfMonth(day), end: addMonths(startOfMonth(day), 1) };
    case "year":
      return { start: startOfYear(day), end: addYears(startOfYear(day), 1) };
    case "30d":
      return { start: subDays(day, 29), end: addDays(day, 1) };
    case "90d":
      return { start: subDays(day, 89), end: addDays(day, 1) };
    default:
      return null;
  }
}

/** The same-length range just before this one, for "vs last month" comparisons. */
export function previousRange(period: OverviewPeriod, range: DayRange): DayRange | null {
  if (period === "month") return { start: subMonths(range.start, 1), end: range.start };
  if (period === "year") return { start: subYears(range.start, 1), end: range.start };
  if (period === "30d" || period === "90d") {
    const days = differenceInCalendarDays(range.end, range.start);
    return { start: subDays(range.start, days), end: range.start };
  }
  return null;
}
