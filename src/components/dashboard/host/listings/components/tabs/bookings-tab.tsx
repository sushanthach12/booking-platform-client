import { GuestEmptyState } from "@/components/dashboard/guest/guest-page-parts";
import type { HostBookingSummary } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { format, isValid, parseISO, startOfDay } from "date-fns";
import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { nightsOf } from "../../utils/listing-stats";

interface BookingsTabProps {
  bookings: HostBookingSummary[];
  currency: string;
}

const STATUS: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Confirmed", className: "bg-primary/10 text-primary" },
  pending: { label: "Awaiting reply", className: "bg-warm-accent-subtle text-foreground" },
  completed: { label: "Completed", className: "bg-background-muted text-muted-foreground" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive" },
  declined: { label: "Declined", className: "bg-destructive/10 text-destructive" },
};

function day(iso?: string): Date | null {
  if (!iso) return null;
  const d = parseISO(iso);
  return isValid(d) ? d : null;
}

function range(b: HostBookingSummary): string {
  const a = day(b.checkIn);
  const z = day(b.checkOut);
  if (!a || !z) return "Dates not set";
  const sameYear = a.getFullYear() === z.getFullYear();
  return `${format(a, sameYear ? "d MMM" : "d MMM yyyy")} – ${format(z, "d MMM yyyy")}`;
}

/** Upcoming stays first (soonest at the top), then past stays (latest first). */
function ordered(bookings: HostBookingSummary[]): HostBookingSummary[] {
  const today = startOfDay(new Date()).getTime();
  const time = (b: HostBookingSummary) => day(b.checkIn)?.getTime() ?? 0;
  const upcoming = bookings.filter((b) => time(b) >= today).sort((x, y) => time(x) - time(y));
  const past = bookings.filter((b) => time(b) < today).sort((x, y) => time(y) - time(x));
  return [...upcoming, ...past];
}

/** Every reservation for this listing. */
export function BookingsTab({ bookings, currency }: BookingsTabProps) {
  if (bookings.length === 0) {
    return (
      <GuestEmptyState
        icon={CalendarDays}
        title="No bookings yet"
        description="When guests book this place, their stays show up here."
      />
    );
  }

  return (
    <div>
      <ul className="divide-y divide-border overflow-hidden rounded-[22px] border border-border bg-card">
        {ordered(bookings).map((b) => {
          const status = STATUS[b.status ?? ""] ?? {
            label: b.status ?? "Unknown",
            className: "bg-background-muted text-muted-foreground",
          };
          const nights = nightsOf(b);
          return (
            <li
              key={b.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_auto_auto] sm:gap-x-6"
            >
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium text-foreground">
                  {b.guestName ?? "Guest"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {b.bookingNumber ?? `#${b.id.slice(0, 8)}`}
                  {b.guestCount ? ` · ${b.guestCount} guest${b.guestCount === 1 ? "" : "s"}` : ""}
                </p>
              </div>
              <p className="col-span-2 row-start-2 text-sm text-muted-foreground sm:col-span-1 sm:row-start-auto">
                <span className="text-foreground">{range(b)}</span>
                {nights > 0 && ` · ${nights} night${nights === 1 ? "" : "s"}`}
              </p>
              <p className="hidden text-right text-[15px] font-semibold tabular-nums text-foreground sm:block">
                {b.totalAmount != null ? formatCurrency(b.totalAmount, b.currency ?? currency) : "—"}
              </p>
              <span
                className={cn(
                  "justify-self-end rounded-full px-2.5 py-1 text-xs font-semibold",
                  status.className,
                )}
              >
                {status.label}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">
        Respond to booking requests from{" "}
        <Link
          href="/dashboard/host/reservations"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Reservations
        </Link>
        .
      </p>
    </div>
  );
}
