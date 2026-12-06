"use client";

import { CalendarX2, Clock } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { CancellationPolicyType } from "@/domain/entities";
import {
  CANCELLATION_POLICY_LABEL,
  CANCELLATION_POLICY_SUMMARY,
  formatPolicyTime,
  resolveCancellationPolicy,
} from "@/lib/utils/cancellation-policy";

export interface BookingReviewStepProps {
  cancellationPolicy?: CancellationPolicyType;
  checkInTime?: string;
  checkOutTime?: string;
  onFullPolicy?: () => void;
  agreed: boolean;
  onAgreedChange: (v: boolean) => void;
  onConfirm: () => void | Promise<void>;
  confirmLabel: string;
  confirmLoading?: boolean;
  confirmError?: string | null;
}

function InfoRow({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3.5">
      <Icon
        className="mt-0.5 size-5 shrink-0 text-muted-foreground"
        strokeWidth={1.5}
      />
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-foreground">{title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
          {children}
        </p>
      </div>
    </div>
  );
}

/**
 * Last checkout step: the listing's real cancellation policy and stay times,
 * the terms agreement and the confirm button.
 */
export function BookingReviewStep({
  cancellationPolicy,
  checkInTime,
  checkOutTime,
  onFullPolicy,
  agreed,
  onAgreedChange,
  onConfirm,
  confirmLabel,
  confirmLoading = false,
  confirmError,
}: BookingReviewStepProps) {
  const policy = resolveCancellationPolicy(cancellationPolicy);
  const checkIn = formatPolicyTime(checkInTime);
  const checkOut = formatPolicyTime(checkOutTime);
  const times = [
    checkIn && `Check-in after ${checkIn}`,
    checkOut && `checkout before ${checkOut}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-[16px] bg-background-muted p-4 sm:p-5">
        <InfoRow
          icon={CalendarX2}
          title={`${CANCELLATION_POLICY_LABEL[policy]} cancellation`}
        >
          {CANCELLATION_POLICY_SUMMARY[policy]}{" "}
          {onFullPolicy && (
            <button
              type="button"
              onClick={onFullPolicy}
              className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Full policy
            </button>
          )}
        </InfoRow>
        {times && (
          <InfoRow icon={Clock} title="Check-in and checkout">
            {times.charAt(0).toUpperCase() + times.slice(1)}.
          </InfoRow>
        )}
      </div>

      <div className="flex items-start gap-3">
        <Checkbox
          id="booking-terms"
          size="lg"
          checked={agreed}
          onCheckedChange={(c) => onAgreedChange(c === true)}
          className="mt-0.5"
        />
        <Label
          htmlFor="booking-terms"
          className="block cursor-pointer text-sm font-normal leading-relaxed text-muted-foreground"
        >
          I agree to Stayly&apos;s{" "}
          <Link
            href="/terms"
            target="_blank"
            rel="noopener"
            className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
          >
            terms of service
          </Link>{" "}
          and the cancellation policy above.
        </Label>
      </div>

      {confirmError && (
        <p
          role="alert"
          className="rounded-[14px] bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {confirmError}
        </p>
      )}

      <Button
        className="h-12 w-full rounded-[14px] text-[15px] font-medium"
        disabled={!agreed || confirmLoading}
        onClick={() => void onConfirm()}
      >
        {confirmLoading ? "Processing…" : confirmLabel}
      </Button>
    </div>
  );
}
