"use client";

import { GUEST_PAGE_CLASS, GuestEmptyState, GuestPageHeader } from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { CloudOff, Star } from "lucide-react";
import { RatingSummary } from "./components/rating-summary";
import { ReviewCard } from "./components/review-card";
import { ReviewsSkeleton } from "./components/reviews-skeleton";
import { useReviews } from "./hooks/use-reviews";

/**
 * Host reviews: the rating breakdown and reply rate beside a feed of guest
 * reviews, each with an inline reply. Data is loaded via
 * {@link useReviews}; aggregates fall back to client-side computation.
 */
export function ReviewsView() {
  const { reviews, summary, loading, error, reload, replyTo } = useReviews();
  const total = summary.totalReviews;
  const awaiting = Math.max(total - summary.respondedCount, 0);

  const headerSummary =
    !loading && !error && total > 0
      ? [
          `${total} review${total === 1 ? "" : "s"} across your listings`,
          awaiting > 0 ? `${awaiting} waiting for a reply` : "All replied to",
        ].join(" · ")
      : undefined;

  let body: React.ReactNode;
  if (loading) {
    body = <ReviewsSkeleton />;
  } else if (error) {
    body = (
      <GuestEmptyState
        icon={CloudOff}
        title="We couldn't load your reviews"
        description="The connection may have dropped. Your reviews and replies are safe."
        action={
          <Button variant="outline" className="h-11 rounded-xl px-5" onClick={reload}>
            Try again
          </Button>
        }
      />
    );
  } else if (reviews.length === 0) {
    body = (
      <GuestEmptyState
        icon={Star}
        title="No reviews yet"
        description="Guests can review a stay once they check out. Their reviews show up here for you to read and reply to."
      />
    );
  } else {
    body = (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
        <RatingSummary summary={summary} />
        <section aria-label="Guest reviews" className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} onReply={replyTo} />
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className={GUEST_PAGE_CLASS}>
      <div className="flex items-start gap-3">
        <SidebarToggle className="mt-1 -ml-2" />
        <div className="min-w-0 flex-1">
          <GuestPageHeader title="Reviews" summary={headerSummary} />
        </div>
      </div>
      <div className="mt-8" aria-live="polite">
        {body}
      </div>
    </div>
  );
}
