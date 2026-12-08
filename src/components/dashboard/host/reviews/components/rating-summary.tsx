"use client";

import type { IReviewSummary } from "@/domain/interfaces";
import { Star } from "lucide-react";
import { StarRating } from "./star-rating";

interface RatingSummaryProps {
  summary: IReviewSummary;
}

const STARS = [5, 4, 3, 2, 1] as const;

/** Sticky left column: average rating, how the stars break down, and the reply rate. */
export function RatingSummary({ summary }: RatingSummaryProps) {
  const { averageRating, totalReviews, breakdown, responseRate, respondedCount } = summary;

  return (
    <section
      aria-labelledby="reviews-rating"
      className="rounded-[22px] bg-background-muted p-6 lg:sticky lg:top-8"
    >
      <h2 id="reviews-rating" className="sr-only">
        Your rating
      </h2>
      <div className="text-center">
        <p className="font-display text-5xl font-medium leading-none tracking-[-0.02em] text-foreground tabular-nums">
          {averageRating > 0 ? averageRating.toFixed(1) : "–"}
        </p>
        <StarRating rating={averageRating} className="mt-3 justify-center" starClassName="size-4" />
        <p className="mt-2 text-sm text-muted-foreground">
          Average of {totalReviews} review{totalReviews === 1 ? "" : "s"}
        </p>
      </div>

      <ul className="mt-6 space-y-2">
        {STARS.map((star) => {
          const count = breakdown[star] ?? 0;
          const pct = totalReviews ? (count / totalReviews) * 100 : 0;
          return (
            <li key={star} className="flex items-center gap-2.5 text-[13px] text-muted-foreground tabular-nums">
              <span className="sr-only">
                {star} star{star === 1 ? "" : "s"}: {count} review{count === 1 ? "" : "s"}
              </span>
              <span className="flex w-7 items-center gap-1" aria-hidden>
                {star}
                <Star className="size-3 fill-warm-accent text-warm-accent" />
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-card" aria-hidden>
                <span className="block h-full rounded-full bg-warm-accent" style={{ width: `${pct}%` }} />
              </span>
              <span className="w-5 text-right" aria-hidden>
                {count}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 border-t border-border pt-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Reply rate</span>
          <span className="font-medium tabular-nums text-foreground">{responseRate}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-card" aria-hidden>
          <div className="h-full rounded-full bg-primary" style={{ width: `${responseRate}%` }} />
        </div>
        <p className="mt-2.5 text-[13px] leading-snug text-muted-foreground">
          You&apos;ve replied to {respondedCount} of {totalReviews}.
        </p>
      </div>
    </section>
  );
}
