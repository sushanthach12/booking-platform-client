"use client";

import { RatingSummary } from "@/components/dashboard/host/reviews/components/rating-summary";
import { ReviewCard } from "@/components/dashboard/host/reviews/components/review-card";
import { GuestEmptyState } from "@/components/dashboard/guest/guest-page-parts";
import { getReviewUseCase } from "@/domain/di";
import type { IHostReview, IReviewSummary } from "@/domain/interfaces";
import { Star } from "lucide-react";
import { useCallback, useState } from "react";

interface ReviewsTabProps {
  reviews: IHostReview[];
}

function deriveSummary(reviews: IHostReview[]): IReviewSummary {
  const breakdown: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  let sum = 0;
  let responded = 0;
  for (const r of reviews) {
    const star = Math.round(r.rating) as 1 | 2 | 3 | 4 | 5;
    if (star >= 1 && star <= 5) breakdown[star] += 1;
    sum += r.rating;
    if (r.response) responded += 1;
  }
  const total = reviews.length;
  return {
    averageRating: total ? sum / total : 0,
    totalReviews: total,
    breakdown,
    respondedCount: responded,
    responseRate: total ? Math.round((responded / total) * 100) : 0,
  };
}

/** This listing's reviews with a rating breakdown and inline replies. */
export function ReviewsTab({ reviews: initial }: ReviewsTabProps) {
  const [reviews, setReviews] = useState<IHostReview[]>(initial);

  const replyTo = useCallback(async (reviewId: string, text: string) => {
    const response = await getReviewUseCase().replyToReview(reviewId, text);
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, response } : r)),
    );
    return response;
  }, []);

  if (reviews.length === 0) {
    return (
      <GuestEmptyState
        icon={Star}
        title="No reviews yet"
        description="After guests stay here and leave a review, you can read and reply to it on this tab."
      />
    );
  }

  const summary = deriveSummary(reviews);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
      <RatingSummary summary={summary} />
      <div className="space-y-3">
        {reviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            onReply={replyTo}
            showProperty={false}
          />
        ))}
      </div>
    </div>
  );
}
