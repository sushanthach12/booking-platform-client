"use client";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { GuestSelector } from "@/components/shared/guest-selector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { getBookingUseCase } from "@/domain/di";
import { buildBookingQuery } from "@/lib/utils/booking-params";
import {
  CANCELLATION_POLICY_SUMMARY,
  resolveCancellationPolicy,
} from "@/lib/utils/cancellation-policy";
import type { PropertyDetailViewState } from "@/lib/utils/map-property";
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

  return (
    <>
      <Card className={className}>
        <CardHeader>
          <div className="flex justify-start items-end">
            <span className="text-2xl font-bold tabular-nums lg:text-3xl">
              ₹{property.pricing.amount.toLocaleString("en-IN")}
            </span>
            <span className="pl-1.5 text-base text-muted-foreground">/ night</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          {/* Combined date + guest block (CHECK-IN | CHECKOUT, then GUESTS) */}
          <div className="rounded-lg border border-border overflow-hidden">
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

          {/* Cancellation policy — summary of this listing's actual tier */}
          <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            {
              CANCELLATION_POLICY_SUMMARY[
                resolveCancellationPolicy(property.cancellationPolicy)
              ]
            }
          </p>

          {/* Availability feedback */}
          {availabilityError ? (
            <p role="alert" className="text-xs text-destructive text-center">
              {availabilityError}
            </p>
          ) : (
            (!dateRange?.from || !dateRange?.to) && (
              <p className="text-xs text-muted-foreground text-center">
                Select check-in and checkout to see the total
              </p>
            )
          )}

          {/* Reserve: checks availability then navigates to book page */}
          <Button
            variant="default"
            size="lg"
            className="w-full rounded-lg py-3"
            disabled={
              !dateRange?.from || !dateRange?.to || checkingAvailability
            }
            onClick={handleReserve}
          >
            {checkingAvailability ? "Checking availability…" : "Reserve"}
          </Button>

          {/* Price Breakdown */}
          {total > 0 && (
            <div className="space-y-2 pt-4 border-t border-border">
              <div className="flex justify-between text-sm lg:text-base">
                <span>
                  ₹{property.pricing.amount.toLocaleString("en-IN")} × {nights}{" "}
                  {nights === 1 ? "night" : "nights"}
                </span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
              {cleaningFee > 0 && (
                <div className="flex justify-between text-sm lg:text-base">
                  <span>Cleaning fee</span>
                  <span>₹{cleaningFee.toLocaleString("en-IN")}</span>
                </div>
              )}
              {serviceFee > 0 && (
                <div className="flex justify-between text-sm lg:text-base">
                  <span>Service fee</span>
                  <span>₹{serviceFee.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold pt-2 border-t border-border text-sm lg:text-base">
                <span>Total</span>
                <span>
                  ₹{(total + cleaningFee + serviceFee).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          )}

          {/* Additional Info */}
          <p className="text-center text-xs text-muted-foreground">
            You won&apos;t be charged yet
          </p>
        </CardContent>
      </Card>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
