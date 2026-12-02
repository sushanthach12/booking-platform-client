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
export function NearYouCard({
  property,
  eager = false,
}: {
  property: PropertyEntity;
  /** Load the image eagerly at high priority — set for cards in the first visible row. */
  eager?: boolean;
}) {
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
    // Concentric frame: radius (22) = image radius (16) + padding (6).
    // Mobile: compact row (text left, square photo right). `sm`+: stacked.
    // The title link stretches over the whole card (::after), so the save
    // button can sit above it without nesting a button inside a link.
    <article className="group relative flex flex-row-reverse rounded-[22px] bg-background-muted p-1.5 transition-colors hover:bg-muted has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2 sm:flex-col">
      <div className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-[16px] bg-muted shadow-[0_1px_2px_rgba(42,59,46,0.08),0_4px_12px_-6px_rgba(42,59,46,0.18)] ring-1 ring-foreground/5 sm:aspect-4/3 sm:w-auto">
        <PropertyThumb
          src={property.images?.[0]}
          alt=""
          sizes="(max-width: 640px) 112px, (max-width: 1024px) 50vw, 25vw"
          eager={eager}
        />
        {isAuthed && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={loading}
            onClick={toggle}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? `Remove ${property.title} from wishlist` : `Save ${property.title} to wishlist`}
            className="absolute top-1 right-1 z-10 size-10 rounded-full bg-card/95 text-foreground shadow-sm hover:bg-card sm:top-2 sm:right-2 sm:size-11"
          >
            <Heart
              className={cn("size-4", wishlisted && "fill-terracotta text-terracotta")}
              aria-hidden
            />
          </Button>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-2.5 py-1.5 sm:block sm:pt-3 sm:pb-2">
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
        <h3 className="truncate font-display text-base font-medium text-foreground">
          <Link
            href={`/properties/${property.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-[22px]"
          >
            {property.title}
          </Link>
        </h3>
        {/* Always reserves its line from `sm` up so cards in a row align. */}
        <p
          className={cn(
            "mt-0.5 truncate text-[13px] text-muted-foreground",
            !details && "max-sm:hidden",
          )}
        >
          {details ?? " "}
        </p>
        <p className="mt-auto pt-2 tabular-nums sm:mt-2 sm:pt-0">
          <span className="font-semibold text-foreground">
            {formatCurrency(property.pricing.amount)}
          </span>
          <span className="text-sm text-muted-foreground"> / night</span>
        </p>
      </div>
    </article>
  );
}
