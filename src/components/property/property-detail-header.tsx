"use client";

import { Heart, MapPin, Share2, Star } from "lucide-react";

import { useWishlistToggle } from "@/domain/hooks/use-wishlist-toggle";
import { cn } from "@/lib/utils";
import { toastError, toastSuccess } from "@/lib/utils/toast";
import { reviewLabel } from "./property-detail-sections";

/** Filled pill: icon-only (40px target) on phones, icon + label from sm up. */
const ACTION_CLASS =
  "inline-flex size-10 items-center justify-center gap-1.5 rounded-full bg-background-muted text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 sm:h-10 sm:w-auto sm:px-4";

/** Share via the native sheet where available, else copy the link. */
export async function shareProperty(title: string) {
  const url = window.location.href;
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toastSuccess("Link copied");
  } catch (error) {
    // The user dismissing the native share sheet is not an error.
    if (error instanceof DOMException && error.name === "AbortError") return;
    toastError(
      error,
      "Couldn't share this link. Copy it from the address bar.",
    );
  }
}

interface PropertyDetailHeaderProps {
  id: string;
  title: string;
  location: string;
  rating: number;
  reviewCount: number | null;
}

/**
 * Title block of the property page: the name, then one meta line (rating,
 * location) and the share / save actions aligned to its baseline.
 */
export function PropertyDetailHeader({
  id,
  title,
  location,
  rating,
  reviewCount,
}: PropertyDetailHeaderProps) {
  const { wishlisted, loading, toggle, isAuthed } = useWishlistToggle(id);
  const hasReviews = (reviewCount ?? 0) > 0;

  return (
    <header className="pb-6 pt-8 lg:pt-10">
      <div className="flex items-start justify-between gap-4">
        <h1 className="min-w-0 font-display text-[clamp(28px,3.2vw,40px)] font-medium leading-[1.1] tracking-[-0.025em] text-foreground text-balance">
          {title}
        </h1>
        <div className="flex shrink-0 items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => shareProperty(title)}
            className={ACTION_CLASS}
          >
            <Share2 className="size-4" strokeWidth={1.75} aria-hidden />
            <span className="max-sm:sr-only">Share</span>
          </button>
          {isAuthed && (
            <button
              type="button"
              onClick={toggle}
              disabled={loading}
              aria-pressed={wishlisted}
              className={ACTION_CLASS}
            >
              <Heart
                className={cn(
                  "size-4",
                  wishlisted && "fill-terracotta text-terracotta",
                )}
                strokeWidth={1.75}
                aria-hidden
              />
              <span className="max-sm:sr-only">
                {wishlisted ? "Saved" : "Save"}
              </span>
            </button>
          )}
        </div>
      </div>

      <p className="mt-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-muted-foreground">
        {hasReviews ? (
          <span className="inline-flex items-center gap-1">
            <Star
              className="size-4 fill-warm-accent text-warm-accent"
              aria-hidden
            />
            <span className="font-semibold tabular-nums text-foreground">
              {rating.toFixed(1)}
            </span>
            <a
              href="#reviews"
              className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/40"
            >
              {reviewLabel(reviewCount ?? 0)}
            </a>
          </span>
        ) : (
          <span className="font-medium text-foreground">New listing</span>
        )}
        {location && (
          <>
            <span aria-hidden className="text-border">
              ·
            </span>
            <a
              href="#location"
              className="inline-flex min-w-0 items-center gap-1 underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/40"
            >
              <MapPin
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden
              />
              <span className="truncate">{location}</span>
            </a>
          </>
        )}
      </p>
    </header>
  );
}
