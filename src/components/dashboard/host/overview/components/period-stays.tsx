import type { HostBookingSummary } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { format, isValid, parseISO } from "date-fns";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { nightsOf } from "../../listings/utils/listing-stats";
import { bookingStatus } from "../../shared/booking-status";
import { OverviewPanelHeading } from "./overview-panel";

const MAX_ROWS = 6;
const RESERVATIONS_HREF = "/dashboard/host/reservations";

function dates(b: HostBookingSummary): string {
  const a = b.checkIn ? parseISO(b.checkIn) : null;
  const z = b.checkOut ? parseISO(b.checkOut) : null;
  if (!a || !z || !isValid(a) || !isValid(z)) return "Dates not set";
  const nights = nightsOf(b);
  return `${format(a, "d MMM")} – ${format(z, "d MMM")}${nights ? ` · ${nights} night${nights === 1 ? "" : "s"}` : ""}`;
}

interface PeriodStaysProps {
  stays: HostBookingSummary[];
  periodLabel: string;
  currency: string;
  /** False when the host has never had a booking, which changes the empty message. */
  hasBookings: boolean;
  /** Offered when the period is empty but other periods aren't. */
  onShowAll?: () => void;
}

/** Stays that overlap the chosen period: who, which listing, when, how much, and where it stands. */
export function PeriodStays({ stays, periodLabel, currency, hasBookings, onShowAll }: PeriodStaysProps) {
  const rows = stays.slice(0, MAX_ROWS);

  return (
    <section aria-labelledby="overview-stays">
      <OverviewPanelHeading
        id="overview-stays"
        title="Stays"
        meta={periodLabel}
        action={
          stays.length > 0 ? (
            <Link
              href={RESERVATIONS_HREF}
              className="-mr-2.5 inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-background-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              All reservations
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          ) : undefined
        }
      />

      {rows.length === 0 ? (
        <div className="rounded-[22px] bg-background-muted px-6 py-12 text-center">
          <p className="font-medium text-foreground">
            {hasBookings ? `No stays ${periodLabel.toLowerCase()}` : "No bookings yet"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {hasBookings
              ? "Nobody is booked in this period. Try a longer one to see past stays."
              : "When guests book one of your places, their stays show up here."}
          </p>
          {hasBookings && onShowAll && (
            <button
              type="button"
              onClick={onShowAll}
              className="mt-4 inline-flex h-10 items-center rounded-xl bg-card px-4 text-sm font-medium text-foreground shadow-sm ring-1 ring-black/5 transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Show all time
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[22px] border border-border bg-card">
          {rows.map((b) => {
            const status = bookingStatus(b.status);
            return (
              <li
                key={b.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-5 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_7.5rem] md:gap-x-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-foreground">{b.guestName ?? "Guest"}</p>
                  <p className="truncate text-sm text-muted-foreground">{b.propertyName ?? "Listing"}</p>
                </div>
                <p className="col-span-2 row-start-2 text-sm text-muted-foreground md:col-span-1 md:row-start-auto">
                  {dates(b)}
                </p>
                <p className="hidden text-right text-[15px] font-semibold tabular-nums text-foreground md:block">
                  {b.totalAmount != null ? formatCurrency(b.totalAmount, b.currency ?? currency, 0) : ""}
                </p>
                <span
                  className={cn(
                    "justify-self-end whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
                    status.className,
                  )}
                >
                  {status.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {stays.length > MAX_ROWS && (
        <p className="mt-3 text-sm text-muted-foreground">
          Showing the latest {MAX_ROWS} of {stays.length}.
        </p>
      )}
    </section>
  );
}
