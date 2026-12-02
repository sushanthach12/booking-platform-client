import type { CancellationPolicyType } from "@/domain/entities";

/** Human label for each cancellation policy tier. */
export const CANCELLATION_POLICY_LABEL: Record<CancellationPolicyType, string> = {
  flexible: "Flexible",
  moderate: "Moderate",
  strict: "Strict",
};

/**
 * One-line, guest-facing summary of a cancellation policy. Mirrors the refund
 * tiers in `CancellationPolicyModal` so the property page never promises more
 * than the booking flow honours.
 */
export const CANCELLATION_POLICY_SUMMARY: Record<CancellationPolicyType, string> = {
  flexible: "Free cancellation up to 24 hours before check-in.",
  moderate:
    "Full refund within 48 hours of booking, then 50% back up to 5 days before check-in.",
  strict:
    "Full refund within 48 hours of booking if check-in is 14+ days away, then 50% back up to 14 days before.",
};

/**
 * Resolve a possibly-missing policy to the tier the booking flow falls back
 * to (`strict`), so summary and modal always agree.
 */
export function resolveCancellationPolicy(
  policy?: CancellationPolicyType,
): CancellationPolicyType {
  return policy ?? "strict";
}

/** Format a backend `HH:mm` time as a 12-hour label, e.g. "15:00" → "3:00 PM". */
export function formatPolicyTime(time?: string): string | null {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h)) return null;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}
