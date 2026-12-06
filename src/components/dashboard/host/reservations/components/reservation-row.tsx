import type { HostBookingSummary } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { format } from "date-fns";
import { bookingStatus } from "../../shared/booking-status";
import { parseDay, stayNights, stayRange, stayTiming } from "../utils/stay-timing";
import { type ReservationActionHandlers, ReservationActions } from "./reservation-actions";

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Check-in day as a calendar tile: "DEC / 12". */
function DateTile({ iso }: { iso?: string }) {
  const day = parseDay(iso);
  return (
    <div
      className="flex size-14 shrink-0 flex-col items-center justify-center rounded-[14px] bg-background-muted"
      aria-hidden
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        {day ? format(day, "MMM") : "—"}
      </span>
      <span className="font-display text-xl font-medium leading-none text-foreground">
        {day ? format(day, "d") : ""}
      </span>
    </div>
  );
}

/**
 * One reservation: check-in tile, guest and listing, dates, total, status and
 * the actions the host can take. Stacks on phones, one line from `sm` up.
 */
export function ReservationRow({
  booking: b,
  busy,
  reserveActions,
  ...handlers
}: {
  booking: HostBookingSummary;
  busy: boolean;
  /** Keep an actions column on wide screens so totals line up across rows. */
  reserveActions: boolean;
} & ReservationActionHandlers) {
  const status = bookingStatus(b.status);
  const nights = stayNights(b);
  const timing = stayTiming(b);
  const details = [
    stayRange(b),
    nights > 0 ? plural(nights, "night") : null,
    b.guestCount ? plural(b.guestCount, "guest") : null,
  ].filter(Boolean);

  return (
    <li className="flex flex-col gap-2.5 px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <DateTile iso={b.checkIn} />
        <div className="min-w-0">
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-[15px] font-medium text-foreground">{b.guestName ?? "Guest"}</span>
            {timing && <span className="shrink-0 text-xs font-medium text-primary">{timing}</span>}
          </p>
          <p className="truncate text-sm text-muted-foreground">{b.propertyName ?? "Listing"}</p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            <span className="text-foreground">{details[0]}</span>
            {details.length > 1 && ` · ${details.slice(1).join(" · ")}`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pl-[72px] sm:flex-nowrap sm:justify-end sm:pl-0">
        <div className="flex items-center gap-3 sm:gap-5">
          <span className="text-[15px] font-semibold text-foreground sm:min-w-24 sm:text-right">
            {b.totalAmount != null ? formatCurrency(b.totalAmount, b.currency ?? "INR", 0) : ""}
          </span>
          <span className="flex sm:w-[120px] sm:justify-end">
            <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", status.className)}>
              {status.label}
            </span>
          </span>
        </div>
        <div
          className={cn(
            "flex justify-end",
            b.status === "pending" && "max-sm:w-full",
            reserveActions ? "max-sm:empty:hidden sm:w-[172px]" : "empty:hidden",
          )}
        >
          <ReservationActions booking={b} busy={busy} {...handlers} />
        </div>
      </div>
    </li>
  );
}
