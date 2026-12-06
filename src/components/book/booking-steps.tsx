"use client";

import { Building2, Check, CreditCard } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import {
  BookingReviewStep,
  type BookingReviewStepProps,
} from "./booking-review-step";

export type PaymentMethodId = "online" | "pay_at_checkin" | null;

export interface BookingStepsProps extends Omit<
  BookingReviewStepProps,
  "confirmLabel"
> {
  /** Controlled open step: "step-1" | "step-2" */
  value: string;
  onValueChange: (val: string) => void;
  /** Selected payment method label when step 1 is completed */
  completedPayment: string | null;
  selectedPaymentId: PaymentMethodId;
  onSelectPayment: (id: PaymentMethodId) => void;
  onPaymentNext: () => void;
  /** Formatted grand total, shown on the confirm button once known. */
  totalLabel?: string;
}

const PAYMENT_OPTIONS: Array<{
  id: Exclude<PaymentMethodId, null>;
  label: string;
  description: string;
  icon: typeof CreditCard;
}> = [
  {
    id: "online",
    label: "Pay online",
    description:
      "UPI, cards or net banking, through Cashfree's secure checkout",
    icon: CreditCard,
  },
  {
    id: "pay_at_checkin",
    label: "Pay at check-in",
    description: "Pay the host directly when you arrive",
    icon: Building2,
  },
];

const ITEM_CLASS =
  "rounded-[22px] border border-border bg-card px-5 transition-shadow duration-200 data-[state=open]:shadow-[0_1px_2px_rgba(20,26,21,0.04),0_16px_40px_-16px_rgba(20,26,21,0.16)] sm:px-6";

const TRIGGER_CLASS =
  "items-center py-5 hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-100 [&>svg]:hidden";

function StepTitle({
  step,
  title,
  done,
  active,
}: {
  step: number;
  title: string;
  done: boolean;
  /** The step currently open. */
  active: boolean;
}) {
  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
          done || active
            ? "bg-primary text-primary-foreground"
            : "bg-background-muted text-muted-foreground",
        )}
      >
        {done ? <Check className="size-4" strokeWidth={2.25} /> : step}
      </span>
      <span className="font-display text-lg font-medium tracking-[-0.015em] text-foreground sm:text-xl">
        {title}
      </span>
    </span>
  );
}

/** Two-step checkout: choose how to pay, then review and confirm. */
export function BookingSteps({
  value,
  onValueChange,
  completedPayment,
  selectedPaymentId,
  onSelectPayment,
  onPaymentNext,
  totalLabel,
  ...review
}: BookingStepsProps) {
  const paymentDone = value !== "step-1" && completedPayment !== null;
  const confirmLabel =
    selectedPaymentId === "pay_at_checkin"
      ? "Confirm reservation"
      : totalLabel
        ? `Confirm and pay ${totalLabel}`
        : "Confirm and pay";

  return (
    <Accordion
      type="single"
      collapsible={false}
      value={value}
      onValueChange={(v) => v && onValueChange(v)}
      className="space-y-4"
    >
      <AccordionItem value="step-1" className={ITEM_CLASS}>
        <AccordionTrigger className={TRIGGER_CLASS}>
          <span className="flex w-full items-center justify-between gap-4">
            <span>
              <StepTitle
                step={1}
                title="How would you like to pay?"
                done={paymentDone}
                active={value === "step-1"}
              />
              {paymentDone && (
                <span className="mt-1 block pl-10 text-sm text-muted-foreground">
                  {completedPayment}
                </span>
              )}
            </span>
            {paymentDone && (
              <span className="shrink-0 text-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4">
                Change
              </span>
            )}
          </span>
        </AccordionTrigger>

        <AccordionContent className="pb-6 pt-1">
          <RadioGroup
            value={selectedPaymentId ?? ""}
            onValueChange={(val) => onSelectPayment(val as PaymentMethodId)}
            className="gap-3"
          >
            {PAYMENT_OPTIONS.map(({ id, label, description, icon: Icon }) => (
              <label
                key={id}
                htmlFor={`pay-${id}`}
                className={cn(
                  "group flex cursor-pointer items-center gap-4 rounded-[16px] border px-4 py-4 transition-colors sm:px-5",
                  selectedPaymentId === id
                    ? "border-primary bg-background-muted"
                    : "border-border hover:border-foreground/25",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-[12px] transition-colors",
                    selectedPaymentId === id
                      ? "bg-primary text-primary-foreground"
                      : "bg-background-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-foreground">
                    {label}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {description}
                  </span>
                </span>
                <RadioGroupItem
                  value={id}
                  id={`pay-${id}`}
                  className="size-5 border-foreground/30 bg-card data-[state=checked]:border-primary [&_svg]:size-2.5"
                />
              </label>
            ))}
          </RadioGroup>

          <div className="mt-5 flex justify-end">
            <Button
              className="h-11 rounded-[14px] px-6 text-[15px] font-medium"
              disabled={!selectedPaymentId}
              onClick={onPaymentNext}
            >
              Continue
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem
        value="step-2"
        disabled={!selectedPaymentId}
        className={ITEM_CLASS}
      >
        <AccordionTrigger className={TRIGGER_CLASS}>
          <span className={cn(!selectedPaymentId && "opacity-60")}>
            <StepTitle
              step={2}
              title="Review and confirm"
              done={false}
              active={value === "step-2"}
            />
          </span>
        </AccordionTrigger>
        <AccordionContent className="pb-6 pt-1">
          <BookingReviewStep {...review} confirmLabel={confirmLabel} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
