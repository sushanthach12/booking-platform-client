import type { HomeDestination } from "@/domain/entities";
import { cityCoverUrl } from "@/lib/server/city-covers";
import { cn } from "@/lib/utils";
import { mergeDestinations } from "@/lib/utils/destinations";
import { formatCurrency } from "@/lib/utils/currency";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Span = { col: number; row: number };

/**
 * Bento spans (12-col grid, 140px rows) per destination count, so every count
 * from 1 to 8 tiles the grid without holes. The first tile is the lead.
 */
const LAYOUTS: Record<number, Span[]> = {
  1: [{ col: 12, row: 3 }],
  2: [{ col: 6, row: 3 }, { col: 6, row: 3 }],
  3: [{ col: 6, row: 2 }, { col: 3, row: 2 }, { col: 3, row: 2 }],
  4: [{ col: 6, row: 2 }, { col: 6, row: 1 }, { col: 3, row: 1 }, { col: 3, row: 1 }],
  5: [{ col: 6, row: 2 }, { col: 3, row: 1 }, { col: 3, row: 1 }, { col: 3, row: 1 }, { col: 3, row: 1 }],
  6: [
    { col: 6, row: 2 }, { col: 3, row: 1 }, { col: 3, row: 1 }, { col: 3, row: 1 }, { col: 3, row: 1 },
    { col: 12, row: 1 },
  ],
  7: [
    { col: 6, row: 3 }, { col: 3, row: 2 }, { col: 3, row: 2 }, { col: 3, row: 1 }, { col: 3, row: 1 },
    { col: 6, row: 1 }, { col: 6, row: 1 },
  ],
  8: [
    { col: 6, row: 3 }, { col: 3, row: 2 }, { col: 3, row: 2 }, { col: 3, row: 1 }, { col: 3, row: 1 },
    { col: 4, row: 1 }, { col: 4, row: 1 }, { col: 4, row: 1 },
  ],
};
const MAX_TILES = 8;

interface Tile {
  city: string;
  region: string;
  coverImage: string | null;
  fromPrice: number | null;
  span: { col: number; row: number };
  lead: boolean;
}

/**
 * Merges city aliases, then maps up to eight cities onto the bento. A curated
 * photo in /public/cities/<slug>.<ext> wins over the listing photo.
 */
function toTiles(items: HomeDestination[]): Tile[] {
  const shown = mergeDestinations(items).slice(0, MAX_TILES);
  const spans = LAYOUTS[shown.length];
  return shown.map((d, i) => ({
    city: d.city,
    region: d.state ?? d.country ?? "",
    coverImage: cityCoverUrl(d.city) ?? d.coverImage ?? null,
    fromPrice: d.fromPrice ?? null,
    span: spans[i],
    lead: i === 0,
  }));
}

/** One destination tile: photo with a bottom scrim, or a plain muted tile. */
function DestinationTile({ tile }: { tile: Tile }) {
  const hasImage = Boolean(tile.coverImage);

  return (
    <Link
      href={`/search?location=${encodeURIComponent(tile.city)}`}
      // Mobile: 2-up with the lead tile full width; bento spans from `sm` up.
      className={cn(
        "group relative flex flex-col justify-end overflow-hidden rounded-[22px] p-5 max-sm:first:col-span-2 max-sm:even:last:col-span-2 sm:[grid-column:span_var(--col-span)] sm:[grid-row:span_var(--row-span)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        tile.lead && "sm:p-7",
        hasImage ? "text-white" : "bg-muted text-foreground",
      )}
      style={{
        ["--col-span" as string]: tile.span.col,
        ["--row-span" as string]: tile.span.row,
      }}
    >
      {tile.coverImage && (
        <>
          <Image
            src={tile.coverImage}
            alt=""
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes={`(max-width: 640px) 50vw, ${Math.round((tile.span.col / 12) * 1440)}px`}
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/25 to-transparent" />
        </>
      )}

      <div className="relative">
        <p
          className={cn(
            "font-display font-medium leading-none tracking-[-0.02em]",
            tile.lead ? "text-[clamp(28px,3vw,40px)]" : "text-2xl",
          )}
        >
          {tile.city}
        </p>
        {tile.region && (
          <p className={cn("mt-1.5 text-[13px]", hasImage ? "text-white/90" : "text-muted-foreground")}>
            {tile.region}
          </p>
        )}
        {tile.lead && tile.fromPrice != null && (
          <p className={cn("mt-2 text-sm", hasImage ? "text-white/85" : "text-muted-foreground")}>
            From {formatCurrency(tile.fromPrice)} a night
          </p>
        )}
      </div>
    </Link>
  );
}

/**
 * Destinations bento. Renders real city tiles from the homepage API; the whole
 * section is hidden when there are none (no demo data).
 */
export function FeaturedDestinations({
  destinations,
}: {
  destinations?: HomeDestination[];
}) {
  if (!destinations || destinations.length === 0) return null;

  const tiles = toTiles(destinations);

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-360 px-6 pt-8 pb-10 lg:px-12 lg:pt-12 lg:pb-14">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 className="font-display text-section font-medium leading-tight tracking-[-0.02em] text-foreground">
            Pick a corner of the country
          </h2>
          <Link
            href="/search"
            className="hidden items-center gap-2 pb-1 text-sm font-medium text-foreground transition-colors hover:text-primary sm:inline-flex"
          >
            Browse all destinations
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        <div className="grid auto-rows-[140px] grid-cols-2 gap-3 sm:grid-cols-12 sm:gap-4">
          {tiles.map((tile) => (
            <DestinationTile key={tile.city} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}
