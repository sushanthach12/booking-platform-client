import { PropertyThumb } from "@/components/shared/property-thumb";
import { cn } from "@/lib/utils";
import { Images } from "lucide-react";
import Link from "next/link";

const TILE =
  "relative overflow-hidden rounded-[16px] bg-muted ring-1 ring-foreground/5";

/**
 * The listing's photos as guests first see them: the cover large, then up to
 * four more beside it on wider screens. Same matte frame as the listing cards
 * (frame 22px = tile 16px + 6px padding).
 */
export function ListingPhotos({
  images,
  title,
  editHref,
}: {
  images: string[];
  title: string;
  editHref: string;
}) {
  const [cover, ...rest] = images;
  // 4 side tiles need 5 photos; 2 need 3. Otherwise the cover spans the frame.
  const side = rest.length >= 4 ? rest.slice(0, 4) : rest.length >= 2 ? rest.slice(0, 2) : [];

  return (
    <div className="relative rounded-[22px] bg-background-muted p-1.5">
      <div
        className={cn(
          "grid gap-1.5",
          images.length > 0 ? "md:h-[clamp(260px,30vw,420px)]" : "h-44",
          side.length === 4 && "md:grid-cols-4 md:grid-rows-2",
          side.length === 2 && "md:grid-cols-3 md:grid-rows-2",
        )}
      >
        <div
          className={cn(
            TILE,
            images.length > 0 ? "aspect-16/10 md:aspect-auto" : "h-full",
            side.length > 0 && "md:col-span-2 md:row-span-2",
          )}
        >
          <PropertyThumb
            src={cover}
            alt={title}
            eager
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        {side.map((src, i) => (
          <div key={`${src}-${i}`} className={cn(TILE, "hidden md:block")}>
            <PropertyThumb src={src} alt="" sizes="25vw" />
          </div>
        ))}
      </div>

      <Link
        href={editHref}
        className="absolute bottom-4 right-4 inline-flex h-9 items-center gap-2 rounded-xl bg-card px-3.5 text-sm font-medium text-foreground shadow-sm ring-1 ring-black/5 transition-colors hover:bg-background-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Images className="size-4" aria-hidden />
        {images.length > 0
          ? `${images.length} photo${images.length === 1 ? "" : "s"}`
          : "Add photos"}
      </Link>
    </div>
  );
}
