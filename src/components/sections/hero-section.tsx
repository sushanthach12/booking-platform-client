import { HeroSearchBar } from "@/components/shared/hero-search-bar";
import { PropertyThumb } from "@/components/shared/property-thumb";
import type { PropertyEntity } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { Check } from "lucide-react";
import Link from "next/link";

const TRUST_CAPABILITIES = [
  "Book directly with hosts",
  "Pay in INR",
  "No hidden fees",
] as const;

/** Max featured listings shown beside the hero copy. */
const MAX_FEATURED = 3;

/** One featured listing: straight photo card with title, place and nightly price. */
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
        "group flex flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4",
        tall && "row-span-2",
      )}
    >
      <div className="relative min-h-40 flex-1 overflow-hidden rounded-2xl bg-muted">
        <PropertyThumb
          src={property.images?.[0]}
          alt={property.title}
          sizes="(max-width: 1024px) 50vw, 320px"
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex items-baseline justify-between gap-3 pt-3">
        <p className="truncate font-display text-[15px] font-medium text-foreground">
          {property.title}
        </p>
        <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
          {formatCurrency(property.pricing.amount)}
          <span className="font-normal text-muted-foreground"> / night</span>
        </p>
      </div>
      {location && (
        <p className="truncate text-[13px] text-muted-foreground">{location}</p>
      )}
    </Link>
  );
}

/**
 * Homepage hero: headline, price promise, inline search. When the API returns
 * featured listings they sit in the right column as plain photo cards; with
 * none, the hero is a single column (no placeholder imagery).
 */
export function HeroSection({ featured = [] }: { featured?: PropertyEntity[] }) {
  const listings = featured.slice(0, MAX_FEATURED);
  const hasFeatured = listings.length > 0;

  return (
    <section className="bg-background">
      <div
        className={cn(
          "mx-auto max-w-360 px-6 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:px-12 lg:pt-24 lg:pb-28",
          hasFeatured &&
            "grid grid-cols-1 items-center gap-16 lg:grid-cols-[1.05fr_1fr]",
        )}
      >
        <div className={hasFeatured ? undefined : "max-w-180"}>
          <h1 className="mb-6 max-w-[14ch] text-balance font-display text-[clamp(40px,5vw,68px)] font-medium leading-[1.04] tracking-[-0.025em] text-foreground">
            Find a stay that feels like{" "}
            <span className="italic text-terracotta">India</span>.
          </h1>

          <p className="mb-10 max-w-120 text-pretty text-base leading-relaxed text-foreground/75 sm:text-lg">
            Heritage havelis, beach villas and homestays you book directly with
            the host. You pay in INR, and the price you see is the price you pay.
          </p>

          <div className="max-w-160">
            <HeroSearchBar />
          </div>

          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
            {TRUST_CAPABILITIES.map((cap) => (
              <li key={cap} className="flex items-center gap-2">
                <Check className="size-3.5 text-primary" aria-hidden />
                {cap}
              </li>
            ))}
          </ul>
        </div>

        {hasFeatured && (
          <div
            className={cn(
              "hidden h-130 gap-5 lg:grid",
              listings.length === 1 && "grid-cols-1",
              listings.length === 2 && "grid-cols-2",
              listings.length === 3 && "grid-cols-2 grid-rows-2",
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
