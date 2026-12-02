"use client";

import { Heart, Star } from "lucide-react";
import Link from "next/link";

import { PropertyThumb } from "@/components/shared/property-thumb";
import { Button } from "@/components/ui/button";
import type { PropertyEntity } from "@/domain/entities";
import { useWishlistToggle } from "@/domain/hooks/use-wishlist-toggle";
import { cn } from "@/lib/utils";

interface PropertyListingCardProps {
  property: PropertyEntity;
  queryString?: string;
  className?: string;
  /** Load the image eagerly — set for cards in the first visible row. */
  eager?: boolean;
  /**
   * Below `sm`, render as a compact row (text left, square photo right)
   * instead of a stacked card. Used by the search results list.
   */
  compactOnMobile?: boolean;
}

function formatPriceParts(p: PropertyEntity["pricing"]): {
  amount: string;
  unit: string;
} {
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.floor(p.amount));
  return {
    amount: formatted,
    unit: ` / ${p.frequency}`,
  };
}

export function PropertyListingCard({
  property,
  queryString,
  className,
  eager = false,
  compactOnMobile = false,
}: PropertyListingCardProps) {
  const compact = compactOnMobile;
  const imageUrl = property.images[0];
  const location = [property.location.city, property.location.state]
    .filter(Boolean)
    .join(", ");
  const rating = Number(property.stats?.rating ?? 0);
  const { amount: priceAmount, unit: priceUnit } = formatPriceParts(
    property.pricing,
  );

  const queryParts = [
    queryString,
    `title=${encodeURIComponent(property.title)}`,
  ].filter(Boolean);
  const href = `/properties/${property.id}?${queryParts.join("&")}`;

  const {
    wishlisted,
    loading: wishlistLoading,
    toggle,
    isAuthed,
  } = useWishlistToggle(property.id, property.isWishlisted ?? false);

  return (
    // Matte frame shared with the homepage cards.
    // Concentric: frame radius (22) = image radius (16) + padding (6).
    // Mobile (compact): row with text left, square photo right. `sm`+: stacked.
    // The title link stretches over the card (::after) so the save button sits
    // above it instead of being nested inside a link.
    <article
      className={cn(
        "group relative flex flex-col rounded-[22px] bg-background-muted p-1.5 transition-colors hover:bg-muted has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2",
        compact && "max-sm:flex-row-reverse",
        className,
      )}
    >
      {/* Image */}
      <div
        className={cn(
          "relative aspect-4/3 overflow-hidden rounded-[16px] bg-muted shadow-[0_1px_2px_rgba(42,59,46,0.08),0_4px_12px_-6px_rgba(42,59,46,0.18)] ring-1 ring-foreground/5",
          compact && "max-sm:aspect-square max-sm:w-28 max-sm:shrink-0",
        )}
      >
        <PropertyThumb
          src={imageUrl}
          alt=""
          sizes={`(max-width: 640px) ${compact ? "112px" : "100vw"}, (max-width: 1024px) 50vw, (max-width: 1536px) 25vw, 20vw`}
          eager={eager}
        />

        {/* Subtle gradient at bottom for legibility */}
        <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent pointer-events-none" />

        {/* Wishlist button — only for authenticated users */}
        {isAuthed && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={wishlistLoading}
            className={cn(
              "absolute top-2 right-2 z-10 size-11 rounded-full bg-card/95 text-foreground shadow-sm hover:bg-card",
              compact && "max-sm:top-1 max-sm:right-1 max-sm:size-10",
            )}
            aria-pressed={wishlisted}
            aria-label={
              wishlisted
                ? `Remove ${property.title} from wishlist`
                : `Save ${property.title} to wishlist`
            }
            onClick={toggle}
          >
            <Heart
              className={cn("size-4", wishlisted && "fill-terracotta text-terracotta")}
              aria-hidden
            />
          </Button>
        )}
      </div>

      {/* Meta */}
      <div
        className={cn(
          "px-2.5 pt-3 pb-2",
          compact && "max-sm:flex max-sm:min-w-0 max-sm:flex-1 max-sm:flex-col max-sm:py-1.5",
        )}
      >
        <div className="flex items-start justify-between gap-3 mb-0.5">
          <p className="font-semibold text-foreground text-sm leading-snug truncate">
            {location}
          </p>
          {rating > 0 && (
            <div className="flex items-center gap-1 shrink-0 mt-px">
              <Star className="size-3 fill-warm-accent text-warm-accent" />
              <span className="text-sm font-medium text-foreground tabular-nums">
                {rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        <p
          className={cn(
            "mb-2 truncate text-sm text-muted-foreground",
            compact && "max-sm:line-clamp-2 max-sm:whitespace-normal",
          )}
        >
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="outline-none after:absolute after:inset-0 after:rounded-[22px]"
          >
            {property.title}
          </Link>
        </p>

        <p className={cn("text-sm font-semibold text-foreground", compact && "max-sm:mt-auto")}>
          {priceAmount}
          <span className="font-normal text-muted-foreground text-xs">
            {priceUnit}
          </span>
        </p>
      </div>
    </article>
  );
}
