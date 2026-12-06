"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { IReviewSummary } from "@/domain/interfaces";
import { Star } from "lucide-react";
import { StarRating } from "./star-rating";

interface RatingSummaryProps {
  summary: IReviewSummary;
}

const STARS = [5, 4, 3, 2, 1] as const;

/** Sticky left-column card: headline rating, star breakdown bars, response rate. */
export function RatingSummary({ summary }: RatingSummaryProps) {
  const { averageRating, totalReviews, breakdown, responseRate } = summary;

  return (
    <Card className="rounded-[22px] border-0 bg-background-muted shadow-none ring-0 lg:sticky lg:top-8">
      <CardContent className="p-6">
        {/* Headline */}
        <div className="text-center">
          <p className="text-5xl font-semibold tracking-[-0.02em] text-foreground">
            {averageRating > 0 ? averageRating.toFixed(1) : "–"}
          </p>
          <StarRating
            rating={averageRating}
            className="mt-2 justify-center"
            starClassName="size-4"
          />
          <p className="mt-2 text-sm text-muted-foreground">
            {totalReviews} review{totalReviews === 1 ? "" : "s"}
          </p>
        </div>

        {/* Star breakdown */}
        <div className="mt-6 space-y-2">
          {STARS.map((star) => {
            const count = breakdown[star] ?? 0;
            const pct = totalReviews ? (count / totalReviews) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="flex w-6 items-center gap-0.5 text-muted-foreground">
                  {star}
                  <Star className="size-3 fill-warm-accent text-warm-accent" />
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-card">
                  <div
                    className="h-full rounded-full bg-warm-accent"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-4 text-right text-muted-foreground">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Response rate */}
        <div className="mt-6 border-t border-border pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Response rate</span>
            <span className="font-semibold text-foreground">
              {responseRate}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-card">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${responseRate}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {summary.respondedCount} of {totalReviews} review
            {totalReviews === 1 ? "" : "s"} responded
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
