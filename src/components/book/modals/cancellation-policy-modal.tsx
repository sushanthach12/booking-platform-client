"use client";

import { Modal } from "@/components/shared/modal";
import type { CancellationPolicyType } from "@/domain/entities";
import { format, subHours } from "date-fns";

import { cn } from "@/lib/utils";
import {
  CANCELLATION_POLICY_LABEL,
  resolveCancellationPolicy,
} from "@/lib/utils/cancellation-policy";

interface PolicyTier {
  timeLabel: string;
  refundTitle: string;
  refundDescription: string;
}

function getPolicyTiers(
  policy: CancellationPolicyType,
  checkIn: Date,
  checkInTime: string,
): PolicyTier[] {
  const [hours, minutes] = checkInTime.split(":").map(Number);
  const checkInDateTime = new Date(checkIn);
  checkInDateTime.setHours(hours, minutes ?? 0, 0, 0);

  const fmt = (d: Date) => `${format(d, "d MMM")}, ${format(d, "h:mm a")}`;

  switch (policy) {
    case "flexible":
      return [
        {
          timeLabel: "Within 24 hours of booking",
          refundTitle: "Full refund",
          refundDescription: "Get back 100% of what you paid.",
        },
        {
          timeLabel: `Before ${fmt(subHours(checkInDateTime, 24))}`,
          refundTitle: "Full refund",
          refundDescription:
            "Cancel at least 24 hours before check-in for a full refund.",
        },
        {
          timeLabel: `After ${fmt(subHours(checkInDateTime, 24))}`,
          refundTitle: "No refund",
          refundDescription: "This reservation is non-refundable.",
        },
      ];

    case "moderate":
      return [
        {
          timeLabel: "Within 48 hours of booking",
          refundTitle: "Full refund",
          refundDescription: "Get back 100% of what you paid.",
        },
        {
          timeLabel: `Before ${fmt(subHours(checkInDateTime, 120))}`,
          refundTitle: "Partial refund",
          refundDescription:
            "Get back 50% of every night. No refund of the service fee.",
        },
        {
          timeLabel: `After ${fmt(subHours(checkInDateTime, 120))}`,
          refundTitle: "No refund",
          refundDescription: "This reservation is non-refundable.",
        },
      ];

    case "strict":
    default:
      return [
        {
          timeLabel: "Within 48 hours of booking",
          refundTitle: "Full refund",
          refundDescription:
            "Get back 100% of what you paid, as long as this is at least 14 days before check-in.",
        },
        {
          timeLabel: `Before ${fmt(subHours(checkInDateTime, 336))}`,
          refundTitle: "Partial refund",
          refundDescription:
            "Get back 50% of every night (excluding the first night). No refund of the service fee.",
        },
        {
          timeLabel: `After ${fmt(subHours(checkInDateTime, 336))}`,
          refundTitle: "No refund",
          refundDescription: "This reservation is non-refundable.",
        },
      ];
  }
}

interface CancellationPolicyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Missing policies fall back to strict, matching the property page. */
  policy?: CancellationPolicyType;
  checkIn: Date;
  /** Listing check-in time as `HH:mm`. */
  checkInTime?: string;
}

/** Refund timeline for the stay, dated from the chosen check-in. */
export function CancellationPolicyModal({
  open,
  onOpenChange,
  policy: rawPolicy,
  checkIn,
  checkInTime = "15:00",
}: CancellationPolicyModalProps) {
  const policy = resolveCancellationPolicy(rawPolicy);
  const tiers = getPolicyTiers(policy, checkIn, checkInTime);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      className="max-w-[520px]"
      description={`${CANCELLATION_POLICY_LABEL[policy]} cancellation policy`}
    >
      <Modal.Header className="pb-1">Cancellation policy</Modal.Header>
      <Modal.Body>
        <p className="text-[15px] text-muted-foreground">
          This stay has a{" "}
          <span className="font-medium text-foreground">
            {CANCELLATION_POLICY_LABEL[policy].toLowerCase()}
          </span>{" "}
          policy.
        </p>
        <ol className="mt-5 divide-y divide-border rounded-[16px] border border-border">
          {tiers.map((tier) => {
            const tone =
              tier.refundTitle === "Full refund"
                ? "bg-primary"
                : tier.refundTitle === "No refund"
                  ? "bg-muted-foreground/40"
                  : "bg-warm-accent";
            return (
              <li
                key={tier.timeLabel}
                className="flex gap-3.5 px-4 py-4 sm:px-5"
              >
                <span
                  aria-hidden
                  className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", tone)}
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-muted-foreground">
                    {tier.timeLabel}
                  </p>
                  <p className="mt-1 text-[15px] font-medium text-foreground">
                    {tier.refundTitle}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {tier.refundDescription}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-[13px] text-muted-foreground">
          Times are in the listing&apos;s local time.
        </p>
      </Modal.Body>
    </Modal>
  );
}
