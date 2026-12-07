import { PropertyThumb } from "@/components/shared/property-thumb";
import { Skeleton } from "@/components/ui/skeleton";
import type { GuestBooking } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import { MapPin } from "lucide-react";
import Link from "next/link";

/**
 * Status chip colours. Solid tinted pills so the state reads at a glance on
 * top of any photo: green confirmed, amber pending, red cancelled, neutral completed.
 */
const STATUS: Record<GuestBooking["status"], { label: string; pill: string; dot: string }> = {
  confirmed: { label: "Confirmed", pill: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  pending: { label: "Pending", pill: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  completed: { label: "Completed", pill: "bg-card text-muted-foreground", dot: "bg-muted-subtle" },
  cancelled: { label: "Cancelled", pill: "bg-red-50 text-red-700", dot: "bg-red-500" },
};

function parseDate(iso: string) {
  const date = parseISO(iso);
  return isValid(date) ? date : null;
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/**
 * Guest booking in the dashboard grid. Same matte frame as the landing-page
 * listing cards (frame 22px = image 16px + 6px padding), with the stay's
 * dates and the all-in total as the primary information.
 */
export function BookingListCard({
  booking,
  eager = false,
}: {
  booking: GuestBooking;
  /** Load the image eagerly at high priority — set for cards in the first visible row. */
  eager?: boolean;
}) {
  const checkIn = parseDate(booking.checkIn);
  const checkOut = parseDate(booking.checkOut);
  const nights = checkIn && checkOut ? differenceInCalendarDays(checkOut, checkIn) : null;
  const status = STATUS[booking.status] ?? STATUS.pending;
  const cancelled = booking.status === "cancelled";

  return (
    <article className="group relative flex flex-col rounded-[22px] bg-background-muted p-1.5 transition-colors hover:bg-muted has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2">
      <div className="relative aspect-16/10 overflow-hidden rounded-[16px] bg-muted shadow-[0_1px_2px_rgba(42,59,46,0.08),0_4px_12px_-6px_rgba(42,59,46,0.18)] ring-1 ring-foreground/5">
        <PropertyThumb
          src={booking.coverImage}
          alt=""
          eager={eager}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className={cn(
            "transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none",
            cancelled && "grayscale-[0.6]",
          )}
        />
        <span
          className={cn(
            "absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 ring-black/5",
            status.pill,
          )}
        >
          <span className={cn("size-1.5 rounded-full", status.dot)} aria-hidden />
          {status.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-3">
        <h3 className="truncate text-[15px] font-semibold leading-snug text-foreground">
          <Link
            href={`/dashboard/bookings/${booking.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-[22px]"
          >
            {booking.propertyName}
          </Link>
        </h3>
        {booking.location && (
          <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            <span className="truncate">{booking.location}</span>
          </p>
        )}

        <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-card px-3 py-2.5">
          <div>
            <dt className="text-xs text-muted-subtle">Check-in</dt>
            <dd className="mt-0.5 text-sm font-medium tabular-nums text-foreground">
              {checkIn ? format(checkIn, "EEE, d MMM yyyy") : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-subtle">Check-out</dt>
            <dd className="mt-0.5 text-sm font-medium tabular-nums text-foreground">
              {checkOut ? format(checkOut, "EEE, d MMM yyyy") : "—"}
            </dd>
          </div>
        </dl>

        <div className="mt-3 flex items-baseline justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {[nights != null && nights > 0 ? plural(nights, "night") : null, plural(booking.guests, "guest")]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="shrink-0 text-xs text-muted-foreground">
            <span
              className={cn(
                "mr-1 text-[15px] font-semibold tabular-nums text-foreground",
                cancelled && "text-muted-foreground line-through",
              )}
            >
              {formatCurrency(booking.totalAmount, booking.currency)}
            </span>
            total
          </p>
        </div>
      </div>
    </article>
  );
}

/** Placeholder with the card's exact shape, so the grid doesn't jump on load. */
export function BookingListCardSkeleton() {
  return (
    <div className="rounded-[22px] bg-background-muted p-1.5" aria-hidden>
      <Skeleton className="bg-foreground/[0.07] aspect-16/10 rounded-[16px]" />
      <div className="space-y-2 px-2.5 pb-2 pt-3">
        <Skeleton className="bg-foreground/[0.07] h-4 w-2/3 rounded" />
        <Skeleton className="bg-foreground/[0.07] h-3.5 w-1/3 rounded" />
        <Skeleton className="bg-foreground/[0.07] mt-3 h-14 rounded-xl" />
        <div className="flex justify-between pt-1">
          <Skeleton className="bg-foreground/[0.07] h-3.5 w-1/3 rounded" />
          <Skeleton className="bg-foreground/[0.07] h-4 w-1/4 rounded" />
        </div>
      </div>
    </div>
  );
}
