"use client";

import { PropertyThumb } from "@/components/shared/property-thumb";
import { Button } from "@/components/ui/button";
import type { PropertyEntity } from "@/domain/entities";
import { useWishlistToggle } from "@/domain/hooks/use-wishlist-toggle";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { Heart, Star } from "lucide-react";
import Link from "next/link";

const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/**
 * Short "5 guests · 2 beds" line, or null when the listing has no capacity data.
 */
function detailLine(p: PropertyEntity): string | null {
  const parts: string[] = [];
  if (p.maxGuests) parts.push(plural(p.maxGuests, "guest"));
  if (p.beds) parts.push(plural(p.beds, "bed"));
  if (p.bathrooms) parts.push(plural(Number(p.bathrooms), "bath"));
  return parts.length > 0 ? parts.join(" · ") : null;
}

/** Listing card for the "Stays near …" rail. Save is wired to the wishlist API. */
export function NearYouCard({ property }: { property: PropertyEntity }) {
  const { wishlisted, loading, toggle, isAuthed } = useWishlistToggle(
    property.id,
    property.isWishlisted ?? false,
  );

  const place = [property.location.city, property.location.state]
    .filter(Boolean)
    .join(", ");
  const details = detailLine(property);
  const rating = property.stats?.reviewCount ? property.stats : null;

  return (
    <Link
      href={`/properties/${property.id}`}
      // Same matte frame as the hero cards.
      // Concentric: frame radius (24) = image radius (16) + padding (8).
      className="group block rounded-[24px] bg-background-muted p-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <div className="relative aspect-4/5 overflow-hidden rounded-[16px] bg-muted shadow-[0_1px_2px_rgba(42,59,46,0.08),0_4px_12px_-6px_rgba(42,59,46,0.18)] ring-1 ring-foreground/5">
        <PropertyThumb
          src={property.images?.[0]}
          alt={property.title}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {isAuthed && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={loading}
            onClick={toggle}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className="absolute top-2 right-2 size-11 rounded-full bg-card/95 text-foreground shadow-sm hover:bg-card"
          >
            <Heart
              className={cn("size-4", wishlisted && "fill-terracotta text-terracotta")}
              aria-hidden
            />
          </Button>
        )}
      </div>

      <div className="px-2.5 pt-3.5 pb-2">
        <div className="mb-1 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="truncate capitalize">
            {[property.type, place].filter(Boolean).join(" · ")}
          </span>
          {rating && (
            <span className="flex shrink-0 items-center gap-1 text-foreground tabular-nums">
              <Star className="size-3.5 fill-warm-accent text-warm-accent" aria-hidden />
              {rating.rating.toFixed(1)}
              <span className="text-muted-foreground">({rating.reviewCount})</span>
            </span>
          )}
        </div>
        <p className="truncate font-display text-[17px] font-medium text-foreground">
          {property.title}
        </p>
        {details && (
          <p className="mt-0.5 text-[13px] text-muted-foreground">{details}</p>
        )}
        <p className="mt-3 tabular-nums">
          <span className="font-semibold text-foreground">
            {formatCurrency(property.pricing.amount)}
          </span>
          <span className="text-sm text-muted-foreground"> / night</span>
        </p>
      </div>
    </Link>
  );
}
