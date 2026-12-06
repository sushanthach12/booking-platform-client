"use client";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { GuestSelector } from "@/components/shared/guest-selector";
import { Button } from "@/components/ui/button";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { getBookingUseCase } from "@/domain/di";
import { buildBookingQuery } from "@/lib/utils/booking-params";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import {
  CANCELLATION_POLICY_LABEL,
  CANCELLATION_POLICY_SUMMARY,
  resolveCancellationPolicy,
} from "@/lib/utils/cancellation-policy";
import type { PropertyDetailViewState } from "@/lib/utils/map-property";
import { CalendarX2 } from "lucide-react";
import { addDays, differenceInDays, startOfDay } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type DateRange } from "react-day-picker";

function getDefaultDateRange(): DateRange {
  const today = startOfDay(new Date());
  return {
    from: today,
    to: addDays(today, 2),
  };
}

/** Fallback guest cap when a listing doesn't report its own maximum. */
const DEFAULT_MAX_GUESTS = 16;

interface GuestCount {
  adults: number;
  children: number;
  infants: number;
}

interface BookingWidgetProps {
  property: PropertyDetailViewState;
  /** Pre-fill dates from URL (e.g. from search check-in/check-out). */
  initialDateRange?: { from: Date; to: Date };
  className?: string;
}

/**
 * Sticky booking card: nightly rate, dates and guests, Reserve, then the
 * all-in price breakdown and this listing's cancellation tier.
 */
export function BookingWidget({
  property,
  initialDateRange,
  className,
}: BookingWidgetProps) {
  const router = useRouter();
  const { requireAuth, authOpen, setAuthOpen } = useAuthGuard();
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() =>
    initialDateRange
      ? { from: initialDateRange.from, to: initialDateRange.to }
      : getDefaultDateRange(),
  );
  const [guestCount, setGuestCount] = useState<GuestCount>({
    adults: 1,
    children: 0,
    infants: 0,
  });
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null,
  );
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  const handleDateChange = (range: DateRange | undefined) => {
    setDateRange(range);
    setAvailabilityError(null);
  };

  const handleReserve = async () => {
    if (!dateRange?.from || !dateRange?.to) return;
    setAvailabilityError(null);
    setCheckingAvailability(true);
    try {
      const result = await getBookingUseCase().checkAvailability({
        propertyId: property.id,
        checkIn: dateRange.from,
        checkOut: dateRange.to,
      });
      if (!result.available) {
        setAvailabilityError(
          result.message ?? "Selected dates are not available.",
        );
        return;
      }
    } catch {
      setAvailabilityError("Could not check availability. Please try again.");
      return;
    } finally {
      setCheckingAvailability(false);
    }
    const query = buildBookingQuery({
      checkIn: dateRange.from,
      checkOut: dateRange.to,
      adults: guestCount.adults,
      children: guestCount.children,
      infants: guestCount.infants,
      currency: "INR",
    });
    const bookingPath = `/book/${property.id}?${query}`;
    requireAuth(bookingPath, () => router.push(bookingPath));
  };

  const calculateNights = () => {
    if (!dateRange?.from || !dateRange?.to) return 0;
    return differenceInDays(dateRange.to, dateRange.from);
  };

  const calculateTotal = () => {
    const nights = calculateNights();
    if (nights <= 0) return 0;
    return property.pricing.amount * nights;
  };

  const total = calculateTotal();
  const nights = calculateNights();
  const cleaningFee = property.pricing.cleaningFee ?? 0;
  const serviceFee = property.pricing.serviceFeePercentage
    ? Math.round(total * (property.pricing.serviceFeePercentage / 100))
    : 0;

  const datesChosen = Boolean(dateRange?.from && dateRange?.to);
  const policy = resolveCancellationPolicy(property.cancellationPolicy);
  const money = (amount: number) => formatCurrency(amount, property.pricing.currency);

  return (
    <>
      <div
        className={cn(
          "rounded-[22px] border border-border bg-card p-5 shadow-[0_18px_40px_-24px_rgba(42,59,46,0.35)] sm:p-6",
          className,
        )}
      >
        <p className="text-[15px] text-muted-foreground">
          <span className="font-display text-[28px] font-medium tracking-[-0.02em] text-foreground">
            {money(property.pricing.amount)}
          </span>{" "}
          / night
        </p>

        <div className="mt-5 overflow-hidden rounded-[14px] border border-border">
          <DateRangePicker
            value={dateRange}
            onChange={handleDateChange}
            placeholder="Add date"
            variant="split"
          />
          <div className="border-t border-border">
            <GuestSelector
              value={guestCount}
              onChange={setGuestCount}
              maxGuests={property.maxGuests ?? DEFAULT_MAX_GUESTS}
              variant="block"
            />
          </div>
        </div>

        {availabilityError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {availabilityError}
          </p>
        )}

        <Button
          variant="default"
          className="mt-4 h-12 w-full rounded-[14px] text-[15px] font-medium"
          disabled={!datesChosen || checkingAvailability}
          onClick={handleReserve}
        >
          {checkingAvailability ? "Checking availability…" : "Reserve"}
        </Button>
        <p className="mt-2.5 text-center text-[13px] text-muted-foreground">
          {datesChosen
            ? "You won't be charged yet"
            : "Choose check-in and checkout to see the total"}
        </p>

        {total > 0 && (
          <dl className="mt-5 space-y-2.5 border-t border-border pt-5 text-[15px]">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {money(property.pricing.amount)} × {nights} {nights === 1 ? "night" : "nights"}
              </dt>
              <dd className="tabular-nums text-foreground">{money(total)}</dd>
            </div>
            {cleaningFee > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Cleaning fee</dt>
                <dd className="tabular-nums text-foreground">{money(cleaningFee)}</dd>
              </div>
            )}
            {serviceFee > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Service fee</dt>
                <dd className="tabular-nums text-foreground">{money(serviceFee)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 border-t border-border pt-3.5 font-semibold text-foreground">
              <dt>Total</dt>
              <dd className="tabular-nums">{money(total + cleaningFee + serviceFee)}</dd>
            </div>
          </dl>
        )}

        <p className="mt-5 flex gap-2.5 rounded-[12px] bg-background-muted px-3.5 py-3 text-[13px] leading-snug text-muted-foreground">
          <CalendarX2 className="mt-px size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          <span>
            <span className="font-medium text-foreground">
              {CANCELLATION_POLICY_LABEL[policy]} cancellation.
            </span>{" "}
            {CANCELLATION_POLICY_SUMMARY[policy]}
          </span>
        </p>
      </div>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
