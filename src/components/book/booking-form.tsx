"use client";

import { differenceInDays } from "date-fns";
import { useCallback, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";

import { getBookingUseCase } from "@/domain/di";
import type { CancellationPolicyType } from "@/domain/entities";
import { useCashfreeCheckout } from "@/lib/hooks/use-cashfree-checkout";
import { BookingConfirmationView } from "./booking-confirmation-view";
import { BookingHeader } from "./booking-header";
import { BookingSteps, type PaymentMethodId } from "./booking-steps";
import { BookingSummaryCard, money } from "./booking-summary-card";
import { CancellationPolicyModal } from "./modals/cancellation-policy-modal";
import { DatePickerModal } from "./modals/date-picker-modal";
import { GuestSelectorModal } from "./modals/guest-selector-modal";
import type {
  ConfirmAndPayViewProps,
  GuestCount,
  PriceBreakdownLine,
} from "./types";
import { useCheckoutPreview } from "./use-checkout-preview";

const PAYMENT_LABEL = {
  online: "Pay online",
  pay_at_checkin: "Pay at check-in",
} as const;

/** Checkout page: payment and review steps beside a live price summary. */
export function BookingForm({
  property,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  currency,
}: ConfirmAndPayViewProps) {
  const { checkout: cashfreeCheckout } = useCashfreeCheckout();
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState<GuestCount>(initialGuests);
  const [activeStep, setActiveStep] = useState("step-1");
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodId>(null);
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingNumber, setBookingNumber] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [tmpDateRange, setTmpDateRange] = useState<DateRange | undefined>();
  const [tmpGuests, setTmpGuests] = useState<GuestCount>(initialGuests);

  const nights = Math.max(0, differenceInDays(checkOut, checkIn));
  const guestCount = guests.adults + guests.children;
  const preview = useCheckoutPreview({
    propertyId: property.id,
    checkIn,
    checkOut,
    nights,
    guests: guestCount,
  });
  const { breakdown, propertyMeta } = preview;

  const policy = (propertyMeta?.cancellationPolicy ??
    property.cancellationPolicy) as CancellationPolicyType | undefined;
  const checkInTime = propertyMeta?.checkInTime ?? property.checkInTime;
  const checkOutTime = propertyMeta?.checkOutTime ?? property.checkOutTime;

  // Until the server quotes the stay, show only what we know: nights × rate.
  const pricePerNight = breakdown?.basePricePerNight ?? property.pricing.amount;
  const grandTotal = breakdown?.grandTotal ?? pricePerNight * nights;
  const lines: PriceBreakdownLine[] = useMemo(() => {
    if (breakdown?.lineItems?.length) {
      return breakdown.lineItems.map((item) => ({
        label: item.label,
        value: item.amount,
        isDiscount: item.type === "discount",
      }));
    }
    return [
      {
        label: `${money(pricePerNight, currency)} × ${nights} night${nights !== 1 ? "s" : ""}`,
        value: pricePerNight * nights,
      },
    ];
  }, [breakdown, pricePerNight, nights, currency]);

  const handleConfirm = useCallback(async () => {
    if (!selectedPayment) {
      setBookingError("Choose how you'd like to pay.");
      return;
    }
    setBookingError(null);
    setIsSubmitting(true);
    try {
      const result = await getBookingUseCase().confirmBooking({
        propertyId: property.id,
        checkIn,
        checkOut,
        guests: guestCount,
        paymentMethod: selectedPayment,
        quoteToken: preview.quoteToken ?? undefined,
      });

      if (selectedPayment === "online" && result.paymentSessionId) {
        const { buildBookingQuery } =
          await import("@/lib/utils/booking-params");
        const bookingQs = buildBookingQuery({ checkIn, checkOut, ...guests });
        const returnUrl = `${window.location.origin}/book/${property.id}/status?bookingId=${result.bookingId}&status={order_status}&${bookingQs}`;
        const cf = await cashfreeCheckout({
          paymentSessionId: result.paymentSessionId,
          returnUrl,
        });
        if (cf.error)
          setBookingError(
            cf.error.message ?? "Payment didn't go through. Try again.",
          );
        return; // Cashfree redirects to returnUrl on success
      }

      setBookingNumber(result.bookingNumber);
      setDone(true);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Booking failed. Try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    cashfreeCheckout,
    checkIn,
    checkOut,
    guestCount,
    guests,
    preview.quoteToken,
    property.id,
    selectedPayment,
  ]);

  if (done) {
    return (
      <BookingConfirmationView
        property={property}
        checkIn={checkIn}
        checkOut={checkOut}
        guests={guests}
        bookingReference={bookingNumber ?? undefined}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1120px] px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pt-12">
      <BookingHeader propertyId={property.id} />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
        <div className="space-y-4">
          {preview.error && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[16px] bg-warm-accent-subtle px-4 py-3 text-sm text-warm-accent-foreground"
            >
              <span>
                We couldn&apos;t confirm the price. The total shown is an
                estimate.
              </span>
              <button
                type="button"
                onClick={() => void preview.retry()}
                className="font-medium underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          )}
          <BookingSteps
            value={activeStep}
            onValueChange={setActiveStep}
            completedPayment={
              selectedPayment ? PAYMENT_LABEL[selectedPayment] : null
            }
            selectedPaymentId={selectedPayment}
            onSelectPayment={setSelectedPayment}
            onPaymentNext={() => setActiveStep("step-2")}
            totalLabel={breakdown ? money(grandTotal, currency) : undefined}
            cancellationPolicy={policy}
            checkInTime={checkInTime}
            checkOutTime={checkOutTime}
            onFullPolicy={() => setPolicyModalOpen(true)}
            agreed={agreed}
            onAgreedChange={setAgreed}
            onConfirm={handleConfirm}
            confirmLoading={isSubmitting}
            confirmError={bookingError}
          />
        </div>

        <aside className="lg:sticky lg:top-24">
          <BookingSummaryCard
            property={property}
            checkIn={checkIn}
            checkOut={checkOut}
            nights={nights}
            guests={guests}
            lines={lines}
            grandTotal={grandTotal}
            currency={currency}
            isLoading={preview.loading}
            isEstimate={!breakdown}
            onChangeDates={() => {
              setTmpDateRange({ from: checkIn, to: checkOut });
              setDateModalOpen(true);
            }}
            onChangeGuests={() => {
              setTmpGuests(guests);
              setGuestModalOpen(true);
            }}
          />
        </aside>
      </div>

      <DatePickerModal
        open={dateModalOpen}
        onOpenChange={setDateModalOpen}
        value={tmpDateRange}
        onValueChange={setTmpDateRange}
        onSave={() => {
          if (tmpDateRange?.from && tmpDateRange.to) {
            setCheckIn(tmpDateRange.from);
            setCheckOut(tmpDateRange.to);
          }
          setDateModalOpen(false);
        }}
      />
      <GuestSelectorModal
        open={guestModalOpen}
        onOpenChange={setGuestModalOpen}
        value={tmpGuests}
        onChange={setTmpGuests}
        onSave={() => {
          setGuests(tmpGuests);
          setGuestModalOpen(false);
        }}
        maxGuests={propertyMeta?.maxGuests ?? property.maxGuests ?? 16}
      />
      <CancellationPolicyModal
        open={policyModalOpen}
        onOpenChange={setPolicyModalOpen}
        policy={policy}
        checkIn={checkIn}
        checkInTime={checkInTime}
      />
    </div>
  );
}
