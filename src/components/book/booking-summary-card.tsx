"use client";

import { format } from "date-fns";
import { Star } from "lucide-react";
import Image from "next/image";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import type {
  BookPropertyViewState,
  GuestCount,
  PriceBreakdownLine,
} from "./types";

interface BookingSummaryCardProps {
  property: BookPropertyViewState;
  checkIn: Date;
  checkOut: Date;
  nights: number;
  guests: GuestCount;
  /** Every price line, in order, that makes up the total. */
  lines: PriceBreakdownLine[];
  grandTotal: number;
  currency: string;
  /** Show skeleton rows while the quote is loading. */
  isLoading?: boolean;
  /** True until the server has quoted the stay (fees and taxes unknown). */
  isEstimate?: boolean;
  onChangeDates: () => void;
  onChangeGuests: () => void;
}

/** Whole rupees stay whole; amounts with paise keep two decimals. */
export function money(amount: number, currency: string): string {
  return formatCurrency(amount, currency, Number.isInteger(amount) ? 0 : 2);
}

function TripRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: React.ReactNode;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{value}</p>
      </div>
      <button
        type="button"
        onClick={onChange}
        aria-label={`Change ${label.toLowerCase()}`}
        className="shrink-0 rounded-full bg-background-muted px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Change
      </button>
    </div>
  );
}

/**
 * Sticky checkout summary: the listing, the trip (editable) and every line of
 * the price, so what the guest sees adds up to what they pay.
 */
export function BookingSummaryCard({
  property,
  checkIn,
  checkOut,
  nights,
  guests,
  lines,
  grandTotal,
  currency,
  isLoading = false,
  isEstimate = false,
  onChangeDates,
  onChangeGuests,
}: BookingSummaryCardProps) {
  const totalGuests = guests.adults + guests.children;
  const reviews = property.reviewCount ?? 0;
  const guestLabel = [
    `${totalGuests} guest${totalGuests !== 1 ? "s" : ""}`,
    guests.infants > 0 &&
      `${guests.infants} infant${guests.infants !== 1 ? "s" : ""}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section
      aria-label="Booking summary"
      className="rounded-[22px] border border-border bg-card p-5 shadow-[0_1px_2px_rgba(20,26,21,0.04),0_16px_40px_-16px_rgba(20,26,21,0.16)] sm:p-6"
    >
      <div className="flex gap-4">
        <div className="relative h-[84px] w-[112px] shrink-0 overflow-hidden rounded-[14px] bg-background-muted">
          <Image
            src={property.imageUrl}
            alt=""
            fill
            sizes="112px"
            loading="eager"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 self-center">
          <p className="text-[13px] capitalize text-muted-foreground">
            {property.type}
          </p>
          <p className="mt-0.5 line-clamp-2 font-display text-[17px] font-medium leading-snug tracking-[-0.015em] text-foreground">
            {property.title}
          </p>
          <p className="mt-1 flex items-center gap-1 text-[13px] text-muted-foreground">
            {reviews > 0 ? (
              <>
                <Star
                  className="size-3.5 fill-warm-accent text-warm-accent"
                  aria-hidden
                />
                <span className="font-medium text-foreground">
                  {Number(property.rating).toFixed(1)}
                </span>
                <span>({reviews})</span>
              </>
            ) : (
              <span className="font-medium text-foreground">New listing</span>
            )}
            {property.isSuperhost && <span>· Superhost</span>}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4 border-t border-border pt-5">
        <TripRow
          label="Dates"
          onChange={onChangeDates}
          value={
            <>
              {format(checkIn, "d MMM")} – {format(checkOut, "d MMM yyyy")} ·{" "}
              {nights} night
              {nights !== 1 ? "s" : ""}
            </>
          }
        />
        <TripRow label="Guests" onChange={onChangeGuests} value={guestLabel} />
      </div>

      <div className="mt-5 border-t border-border pt-5">
        <h2 className="mb-3 font-display text-lg font-medium tracking-[-0.015em] text-foreground">
          Price details
        </h2>
        {isLoading ? (
          <div
            className="space-y-3"
            aria-busy="true"
            aria-label="Loading price"
          >
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : (
          <dl className="space-y-2.5 text-[15px]">
            {lines.map(({ label, value, isDiscount }) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd
                  className={cn(
                    "text-foreground",
                    isDiscount && "font-medium text-primary",
                  )}
                >
                  {isDiscount ? "−" : ""}
                  {money(Math.abs(value), currency)}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border pt-4">
          <span className="text-[15px] font-semibold text-foreground">
            Total{" "}
            <span className="font-normal text-muted-foreground">
              ({currency})
            </span>
          </span>
          {isLoading ? (
            <Skeleton className="h-6 w-24" />
          ) : (
            <span className="font-display text-xl font-medium tracking-[-0.015em] text-foreground">
              {money(grandTotal, currency)}
            </span>
          )}
        </div>
        {isEstimate && !isLoading && (
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Estimate. Any fees and taxes are added once the price is confirmed.
          </p>
        )}
      </div>
    </section>
  );
}
