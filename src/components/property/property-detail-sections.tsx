"use client";

import { MapPin, Star } from "lucide-react";

import { MapDisplay } from "@/components/map/map-display";
import {
  CANCELLATION_POLICY_LABEL,
  CANCELLATION_POLICY_SUMMARY,
  formatPolicyTime,
  resolveCancellationPolicy,
} from "@/lib/utils/cancellation-policy";
import type { PropertyDetailViewState } from "@/lib/utils/map-property";

/** Section heading used across the property detail page. */
export function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-5 text-lg font-semibold text-foreground">{children}</h2>
  );
}

/** Pluralise a review count, e.g. 1 → "1 review", 3 → "3 reviews". */
export function reviewLabel(count: number): string {
  return `${count} ${count === 1 ? "review" : "reviews"}`;
}

/**
 * Rating summary. Shows only what the data supports — the score and how many
 * reviews it rests on — or an honest empty state for unreviewed listings.
 */
export function ReviewsSection({
  rating,
  reviewCount,
}: Pick<PropertyDetailViewState, "rating" | "reviewCount">) {
  const hasReviews = (reviewCount ?? 0) > 0;

  return (
    <section className="rounded-2xl border border-border bg-card p-6 lg:p-8">
      <SectionHeading>Rating &amp; reviews</SectionHeading>
      {hasReviews ? (
        <div className="flex items-center gap-5">
          <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <span className="text-3xl font-semibold leading-none tabular-nums">
              {rating.toFixed(1)}
            </span>
            <span className="mt-1 text-xs opacity-75">out of 5</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Star className="size-4 fill-warm-accent text-warm-accent" />
            Based on {reviewLabel(reviewCount ?? 0)}
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No reviews yet. Guests can leave one after their stay.
        </p>
      )}
    </section>
  );
}

/** Cancellation policy and check-in/out times, sourced from the listing. */
export function HouseRulesSection({
  cancellationPolicy,
  checkInTime,
  checkOutTime,
}: Pick<
  PropertyDetailViewState,
  "cancellationPolicy" | "checkInTime" | "checkOutTime"
>) {
  const policy = resolveCancellationPolicy(cancellationPolicy);
  const checkIn = formatPolicyTime(checkInTime);
  const checkOut = formatPolicyTime(checkOutTime);

  const rules = [
    `${CANCELLATION_POLICY_LABEL[policy]} cancellation: ${CANCELLATION_POLICY_SUMMARY[policy]}`,
    checkIn || checkOut
      ? [checkIn && `Check-in after ${checkIn}`, checkOut && `Checkout before ${checkOut}`]
          .filter(Boolean)
          .join(" · ")
      : null,
  ].filter((rule): rule is string => Boolean(rule));

  return (
    <section className="rounded-2xl border border-border p-6 lg:p-8">
      <SectionHeading>Cancellation &amp; check-in</SectionHeading>
      <ul className="space-y-3">
        {rules.map((rule) => (
          <li
            key={rule}
            className="flex items-start gap-3 text-sm text-muted-foreground lg:text-base"
          >
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-terracotta" />
            {rule}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Map of the listing, or a plain location line when coordinates are missing. */
export function LocationSection({
  location,
  coordinates,
}: Pick<PropertyDetailViewState, "location" | "coordinates">) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-border bg-muted px-6 py-4">
        <MapPin className="size-4 shrink-0 text-terracotta" />
        <h2 className="font-semibold text-foreground">Where you&apos;ll be</h2>
        <span className="text-sm text-muted-foreground">{location}</span>
      </div>

      {coordinates ? (
        <MapDisplay
          latitude={coordinates.lat}
          longitude={coordinates.lng}
          height="320px"
          zoom={15}
          className="w-full"
        />
      ) : (
        <p className="px-6 py-8 text-sm text-muted-foreground">
          The host hasn&apos;t pinned this place on the map yet.
        </p>
      )}
    </section>
  );
}
