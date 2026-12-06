import { HeroSearchBar } from "@/components/shared/hero-search-bar";
import { PropertyThumb } from "@/components/shared/property-thumb";
import type { PropertyEntity } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import Link from "next/link";

/** Max featured listings shown with the hero. */
const MAX_FEATURED = 3;

/**
 * One featured listing: straight photo card with title, place and nightly price.
 * Below `lg` it is a fixed-width slide in a swipe strip; from `lg` it fills a
 * grid cell (the first of three spans two rows).
 */
function FeaturedCard({
  property,
  tall = false,
}: {
  property: PropertyEntity;
  tall?: boolean;
}) {
  const location = [property.location.city, property.location.state]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      href={`/properties/${property.id}`}
      className={cn(
        // Concentric matte frame: outer radius (22) = inner radius (16) + padding (6).
        "group flex w-[78vw] max-w-80 shrink-0 snap-start flex-col rounded-[22px] bg-background-muted p-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:w-auto lg:max-w-none",
        tall && "lg:row-span-2",
      )}
    >
      <div className="relative aspect-4/3 overflow-hidden rounded-[16px] bg-muted shadow-[0_1px_2px_rgba(42,59,46,0.08),0_4px_12px_-6px_rgba(42,59,46,0.18)] ring-1 ring-foreground/5 lg:aspect-auto lg:min-h-36 lg:flex-1">
        <PropertyThumb
          src={property.images?.[0]}
          alt={property.title}
          sizes="(max-width: 1024px) 78vw, 320px"
          eager
        />
      </div>
      {/* Same text order as the near-you cards: place, title, price. */}
      <div className="px-2.5 pt-3 pb-2">
        {location && (
          <p className="mb-1 truncate text-xs text-muted-foreground">
            {location}
          </p>
        )}
        <p className="truncate font-display text-base font-medium text-foreground">
          {property.title}
        </p>
        <p className="mt-2 text-sm tabular-nums">
          <span className="font-semibold text-foreground">
            {formatCurrency(property.pricing.amount)}
          </span>
          <span className="text-muted-foreground"> / night</span>
        </p>
      </div>
    </Link>
  );
}

/**
 * Homepage hero: headline, one line of context and the search bar. Featured
 * listings sit in the right column on desktop and in a swipe strip below the
 * search on smaller screens. With none, the hero centres as a single column.
 */
export function HeroSection({
  featured = [],
}: {
  featured?: PropertyEntity[];
}) {
  const listings = featured.slice(0, MAX_FEATURED);
  const hasFeatured = listings.length > 0;

  return (
    <section className="bg-background">
      <div
        className={cn(
          "mx-auto max-w-360 px-6 pt-10 pb-10 sm:pt-14 sm:pb-12 lg:px-12",
          hasFeatured
            ? "grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-12"
            : "lg:pt-24 lg:pb-20",
        )}
      >
        <div
          className={cn(
            "min-w-0",
            !hasFeatured && "mx-auto max-w-190 sm:text-center",
          )}
        >
          <h1
            className={cn(
              "mb-6 max-w-[14ch] text-balance font-display text-[clamp(40px,5vw,68px)] font-medium leading-[1.04] tracking-[-0.025em] text-foreground",
              !hasFeatured && "sm:mx-auto sm:max-w-[16ch]",
            )}
          >
            Find a stay that feels like{" "}
            <span className="italic text-terracotta">India</span>.
          </h1>

          <p
            className={cn(
              "mb-10 max-w-120 text-pretty text-base leading-relaxed text-foreground/75 sm:text-lg",
              !hasFeatured && "sm:mx-auto",
            )}
          >
            Heritage havelis, beach villas and homestays across the country,
            booked directly with the people who host them.
          </p>

          <div className={cn("max-w-160", !hasFeatured && "mx-auto text-left")}>
            <HeroSearchBar />
          </div>
        </div>

        {hasFeatured && (
          <div
            className={cn(
              "-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 scrollbar-hide",
              "lg:mx-0 lg:grid lg:h-130 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0",
              listings.length === 1 && "lg:grid-cols-1",
              listings.length === 2 && "lg:grid-cols-2",
              listings.length === 3 && "lg:grid-cols-2 lg:grid-rows-2",
            )}
          >
            {listings.map((property, i) => (
              <FeaturedCard
                key={property.id}
                property={property}
                tall={i === 0 && listings.length === 3}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
