import type { HostBookingSummary } from "@/domain/entities";

export type BookingRole = "check-in" | "check-out" | "staying";

/** A booking placed on a specific calendar day, tagged by its role that day. */
export interface DayBooking {
  booking: HostBookingSummary;
  role: BookingRole;
}

/**
 * Calendar colours per booking status, from the design tokens so they match the
 * reservation pills. Labels come from `bookingStatus()` in `host/shared`.
 */
export const STATUS_THEME: Record<string, { dot: string; chip: string }> = {
  confirmed: { dot: "bg-primary", chip: "bg-primary/10 text-primary" },
  pending: { dot: "bg-warm-accent", chip: "bg-warm-accent-subtle text-foreground" },
  completed: { dot: "bg-muted-subtle", chip: "bg-background-muted text-muted-foreground" },
  cancelled: {
    dot: "bg-destructive",
    chip: "bg-destructive/10 text-destructive line-through decoration-destructive/40",
  },
  declined: {
    dot: "bg-destructive",
    chip: "bg-destructive/10 text-destructive line-through decoration-destructive/40",
  },
};

export const FALLBACK_THEME = {
  dot: "bg-muted-subtle",
  chip: "bg-background-muted text-muted-foreground",
};

export function themeFor(status?: string) {
  return (status && STATUS_THEME[status]) || FALLBACK_THEME;
}

/** `2026-06-14T...` | `2026-06-14` → `2026-06-14`. Avoids timezone drift. */
export function dateKeyFromISO(iso?: string): string | null {
  if (!iso) return null;
  return iso.slice(0, 10);
}

/** Build a stable `YYYY-MM-DD` key from a local Date. */
export function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parse a `YYYY-MM-DD` key into a local Date at midnight. */
export function fromKey(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

export function isSameMonth(date: Date, year: number, month: number) {
  return date.getFullYear() === year && date.getMonth() === month;
}

/**
 * Build a map of `YYYY-MM-DD` → bookings active that day.
 * A booking occupies each night in `[checkIn, checkOut)`, and is also surfaced
 * on the check-out day so hosts see the turnover. Cancelled/declined stays are
 * collapsed to their check-in day only (they no longer occupy nights).
 */
export function bucketByDay(
  bookings: HostBookingSummary[],
): Map<string, DayBooking[]> {
  const map = new Map<string, DayBooking[]>();

  const push = (key: string, entry: DayBooking) => {
    const list = map.get(key);
    if (list) list.push(entry);
    else map.set(key, [entry]);
  };

  for (const booking of bookings) {
    const inKey = dateKeyFromISO(booking.checkIn);
    const outKey = dateKeyFromISO(booking.checkOut);
    if (!inKey) continue;

    const inactive =
      booking.status === "cancelled" || booking.status === "declined";

    if (inactive || !outKey) {
      push(inKey, { booking, role: "check-in" });
      continue;
    }

    const start = fromKey(inKey);
    const end = fromKey(outKey);
    for (
      let d = new Date(start);
      d <= end;
      d.setDate(d.getDate() + 1)
    ) {
      const key = toKey(d);
      const role: BookingRole =
        key === inKey ? "check-in" : key === outKey ? "check-out" : "staying";
      push(key, { booking, role });
    }
  }

  return map;
}

/**
 * 6-week (42-cell) grid covering `month`, padded with leading/trailing days
 * from adjacent months. Weeks start on Sunday.
 */
export function buildMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const ROLE_LABEL: Record<BookingRole, string> = {
  "check-in": "Checks in",
  "check-out": "Checks out",
  staying: "Staying",
};
