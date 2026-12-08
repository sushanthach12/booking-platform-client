"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { IHostReview } from "@/domain/interfaces";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { StarRating } from "./star-rating";

interface ReviewCardProps {
  review: IHostReview;
  onReply: (reviewId: string, text: string) => Promise<unknown>;
  /** Hide the listing name when the page is already about one listing. */
  showProperty?: boolean;
}

const AVATAR_TINTS = [
  "bg-primary-subtle text-primary-dark",
  "bg-warm-accent-subtle text-foreground",
  "bg-background-muted text-muted-foreground",
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "G";
}

function tintFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + hash * 31;
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}

/** A single review with star rating, body, and an inline host-reply flow. */
export function ReviewCard({
  review,
  onReply,
  showProperty = true,
}: ReviewCardProps) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      await onReply(review.id, text);
      toast.success("Reply posted");
      setReplying(false);
      setText("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "We couldn't post your reply. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className="rounded-[22px] border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <Avatar className="size-10">
          <AvatarImage src={review.guestAvatar ?? undefined} alt="" />
          <AvatarFallback
            className={cn("text-xs font-medium", tintFor(review.guestName))}
          >
            {initials(review.guestName)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[15px] font-medium text-foreground">
              {review.guestName}
            </span>
            <StarRating rating={review.rating} />
            <span className="sr-only">Rated {review.rating} out of 5</span>
          </div>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {showProperty && `${review.propertyName} · `}
            {format(parseISO(review.createdAt), "d MMM yyyy")}
          </p>

          {review.comment && (
            <p
              className="mt-2.5 max-w-[68ch] text-pretty text-[15px] leading-relaxed text-foreground"
            >
              {review.comment}
            </p>
          )}

          {/* Existing host response */}
          {review.response ? (
            <div className="mt-4 rounded-[14px] bg-background-muted px-4 py-3">
              <p className="text-[13px] font-medium text-muted-foreground">
                Your reply
              </p>
              <p className="mt-1 max-w-[68ch] text-pretty text-sm leading-relaxed text-foreground">
                {review.response.text}
              </p>
            </div>
          ) : replying ? (
            <div className="mt-4 space-y-2.5">
              <label htmlFor={`reply-${review.id}`} className="sr-only">
                Reply to {review.guestName}
              </label>
              <Textarea
                id={`reply-${review.id}`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Thank ${review.guestName.split(" ")[0] || "your guest"}, or answer a point they raised`}
                autoFocus
                className="min-h-24 resize-none rounded-xl text-[15px]"
              />
              <p className="text-[13px] text-muted-foreground">
                {review.guestName.split(" ")[0] || "The guest"} sees your reply under their review.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  className="h-9 rounded-xl px-4"
                  onClick={handleSubmit}
                  disabled={!text.trim() || submitting}
                >
                  {submitting ? "Posting…" : "Post reply"}
                </Button>
                <Button
                  variant="ghost"
                  className="h-9 rounded-xl px-4"
                  onClick={() => {
                    setReplying(false);
                    setText("");
                  }}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Reply trigger — only when not yet responded */}
        {!review.response && !replying && (
          <Button
            variant="outline"
            className="h-9 shrink-0 rounded-xl px-4 shadow-none"
            aria-label={`Reply to ${review.guestName}`}
            onClick={() => setReplying(true)}
          >
            Reply
          </Button>
        )}
      </div>
    </article>
  );
}
