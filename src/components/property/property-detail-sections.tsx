"use client";

import { CalendarX2, Clock, Star } from "lucide-react";
import { useState } from "react";

import { MapDisplay } from "@/components/map/map-display";
import { cn } from "@/lib/utils";
import {
  CANCELLATION_POLICY_LABEL,
  CANCELLATION_POLICY_SUMMARY,
  formatPolicyTime,
  resolveCancellationPolicy,
} from "@/lib/utils/cancellation-policy";
import type { PropertyDetailViewState } from "@/lib/utils/map-property";

/** Descriptions longer than this get clamped behind a "Read more" toggle. */
const DESCRIPTION_CLAMP_CHARS = 320;

/** Section heading used across the property detail page. */
export function SectionHeading({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className="mb-5 font-display text-xl font-medium tracking-[-0.015em] text-foreground sm:text-[22px]"
    >
      {children}
    </h2>
  );
}

/** Pluralise a review count, e.g. 1 → "1 review", 3 → "3 reviews". */
export function reviewLabel(count: number): string {
  return `${count} ${count === 1 ? "review" : "reviews"}`;
}

/** The host's description, clamped to four lines when it runs long. */
export function AboutSection({ description }: { description: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = description.length > DESCRIPTION_CLAMP_CHARS;

  return (
    <section className="py-8">
      <SectionHeading>About this place</SectionHeading>
      <p
        className={cn(
          "max-w-[68ch] whitespace-pre-line text-[15px] leading-7 text-foreground/80 sm:text-base",
          isLong && !expanded && "line-clamp-4",
        )}
      >
        {description}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          aria-expanded={expanded}
          className="mt-3 text-[15px] font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </section>
  );
}

/**
 * Rating summary. Shows only what the data supports (the score and how many
 * reviews it rests on), or an honest empty state for unreviewed listings.
 */
export function ReviewsSection({
  rating,
  reviewCount,
}: Pick<PropertyDetailViewState, "rating" | "reviewCount">) {
  const count = reviewCount ?? 0;

  return (
    <section className="scroll-mt-24 py-8" id="reviews">
      <SectionHeading>Reviews</SectionHeading>
      {count > 0 ? (
        <div className="flex items-center gap-4">
          <span className="font-display text-[40px] font-medium leading-none tracking-[-0.03em] text-foreground">
            {rating.toFixed(1)}
          </span>
          <div>
            <div className="flex gap-0.5" role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "size-4",
                    i < Math.round(rating)
                      ? "fill-warm-accent text-warm-accent"
                      : "fill-muted text-muted",
                  )}
                  aria-hidden
                />
              ))}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Based on {reviewLabel(count)}</p>
          </div>
        </div>
      ) : (
        <p className="text-[15px] text-muted-foreground">
          No reviews yet. Guests can leave one after their stay.
        </p>
      )}
    </section>
  );
}

function RuleRow({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3.5">
      <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" strokeWidth={1.5} />
      <div>
        <p className="text-[15px] font-medium text-foreground">{title}</p>
        <p className="mt-0.5 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
          {children}
        </p>
      </div>
    </li>
  );
}

/** Cancellation policy and check-in/out times, sourced from the listing. */
export function HouseRulesSection({
  cancellationPolicy,
  checkInTime,
  checkOutTime,
}: Pick<PropertyDetailViewState, "cancellationPolicy" | "checkInTime" | "checkOutTime">) {
  const policy = resolveCancellationPolicy(cancellationPolicy);
  const checkIn = formatPolicyTime(checkInTime);
  const checkOut = formatPolicyTime(checkOutTime);
  const times = [checkIn && `Check-in after ${checkIn}`, checkOut && `checkout before ${checkOut}`]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="py-8">
      <SectionHeading>Things to know</SectionHeading>
      <ul className="space-y-5">
        <RuleRow icon={CalendarX2} title={`${CANCELLATION_POLICY_LABEL[policy]} cancellation`}>
          {CANCELLATION_POLICY_SUMMARY[policy]}
        </RuleRow>
        {times && (
          <RuleRow icon={Clock} title="Check-in and checkout">
            {times.charAt(0).toUpperCase() + times.slice(1)}.
          </RuleRow>
        )}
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
    <section className="scroll-mt-24 border-t border-border py-10" id="location">
      <SectionHeading>Where you&apos;ll be</SectionHeading>
      <p className="-mt-3 mb-5 text-[15px] text-muted-foreground">{location}</p>
      {coordinates ? (
        <div className="overflow-hidden rounded-[18px] ring-1 ring-border">
          <MapDisplay
            latitude={coordinates.lat}
            longitude={coordinates.lng}
            height="400px"
            zoom={15}
            className="w-full"
          />
        </div>
      ) : (
        <p className="rounded-[18px] bg-background-muted px-6 py-8 text-[15px] text-muted-foreground">
          The host hasn&apos;t pinned this place on the map yet.
        </p>
      )}
    </section>
  );
}
