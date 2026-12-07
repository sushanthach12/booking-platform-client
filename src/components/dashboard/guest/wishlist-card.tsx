import { PropertyThumb } from "@/components/shared/property-thumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { WishlistItem } from "@/domain/entities";
import { formatCurrency } from "@/lib/utils/currency";
import { Heart } from "lucide-react";
import Link from "next/link";

/**
 * Saved stay in the wishlist grid. Mirrors the landing-page listing card:
 * matte frame (22px = 16px image + 6px padding), location first, title, then
 * the nightly rate. The title link covers the card; the heart sits above it.
 */
export function WishlistCard({
  item,
  removing,
  onRemove,
  eager = false,
}: {
  item: WishlistItem;
  /** Load the image eagerly at high priority — set for cards in the first visible row. */
  eager?: boolean;
  removing: boolean;
  onRemove: (propertyId: string) => void;
}) {
  const { propertyId, property } = item;
  const title = property?.title ?? "Saved stay";
  const location = [property?.city, property?.state].filter(Boolean).join(", ");

  return (
    <article className="group relative flex flex-col rounded-[22px] bg-background-muted p-1.5 transition-colors hover:bg-muted has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2">
      <div className="relative aspect-4/3 overflow-hidden rounded-[16px] bg-muted shadow-[0_1px_2px_rgba(42,59,46,0.08),0_4px_12px_-6px_rgba(42,59,46,0.18)] ring-1 ring-foreground/5">
        <PropertyThumb
          src={property?.coverImage}
          alt=""
          eager={eager}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, (max-width: 1680px) 33vw, 25vw"
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={removing}
          onClick={() => onRemove(propertyId)}
          aria-label={`Remove ${title} from wishlist`}
          className="absolute right-2 top-2 z-10 size-11 rounded-full bg-card/95 text-foreground shadow-sm hover:bg-card"
        >
          <Heart className="size-4 fill-terracotta text-terracotta" aria-hidden />
        </Button>
      </div>

      <div className="px-2.5 pb-2 pt-3">
        {location && (
          <p className="truncate text-sm font-semibold leading-snug text-foreground">{location}</p>
        )}
        <h3 className={location ? "mb-2 truncate text-sm text-muted-foreground" : "mb-2 truncate text-sm font-semibold text-foreground"}>
          <Link
            href={`/properties/${propertyId}`}
            className="outline-none after:absolute after:inset-0 after:rounded-[22px]"
          >
            {title}
          </Link>
        </h3>
        {property?.basePrice != null && (
          <p className="text-sm font-semibold tabular-nums text-foreground">
            {formatCurrency(property.basePrice, property.currency ?? "INR")}
            <span className="text-xs font-normal text-muted-foreground"> / night</span>
          </p>
        )}
      </div>
    </article>
  );
}

/** Placeholder with the card's exact shape. */
export function WishlistCardSkeleton() {
  return (
    <div className="rounded-[22px] bg-background-muted p-1.5" aria-hidden>
      <Skeleton className="bg-foreground/[0.07] aspect-4/3 rounded-[16px]" />
      <div className="space-y-2 px-2.5 pb-2 pt-3">
        <Skeleton className="bg-foreground/[0.07] h-4 w-1/2 rounded" />
        <Skeleton className="bg-foreground/[0.07] h-3.5 w-3/4 rounded" />
        <Skeleton className="bg-foreground/[0.07] h-4 w-1/4 rounded" />
      </div>
    </div>
  );
}
