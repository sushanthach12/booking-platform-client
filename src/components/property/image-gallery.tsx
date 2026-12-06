"use client";

import { DefaultPropertyIcon } from "@/components/shared/icons/default-property-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface ImageGalleryProps {
  propertyId: string;
  images: string[];
  title: string;
  className?: string;
}

export function ImageGallery({
  propertyId,
  images,
  title,
  className,
}: ImageGalleryProps) {
  const occupied = images.length;
  const hasImages = occupied > 0;
  const photosHref = `/properties/${propertyId}/photos`;

  if (!hasImages) {
    return (
      <div
        className={cn(
          "relative flex aspect-4/3 max-h-[460px] w-full items-center justify-center overflow-hidden rounded-[18px] bg-background-muted sm:aspect-[5/2]",
          className,
        )}
      >
        <DefaultPropertyIcon size="xl" />
      </div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <Link
        href={photosHref}
        className={cn(
          // Phones show the cover alone (the rest is one tap away); wider
          // screens get the mosaic, capped so it never fills the viewport.
          "grid aspect-4/3 w-full grid-cols-1 gap-2 overflow-hidden rounded-[18px] bg-background-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:aspect-[5/2] sm:max-h-[460px] max-sm:[&>*:not(:first-child)]:hidden",
          occupied === 2 && "sm:grid-cols-2",
          occupied === 3 && "sm:grid-cols-[2fr_1fr] sm:grid-rows-2",
          occupied >= 4 && "sm:grid-cols-[2fr_1fr_1fr] sm:grid-rows-2",
        )}
      >
        {/* Large image - left, spans 2 rows */}
        <div
          className={cn(
            "relative min-h-0 overflow-hidden group",
            occupied >= 3 && "sm:row-span-2",
          )}
        >
          <Image
            src={images[0]}
            alt={`${title} - Cover`}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 60vw, 100vw"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
        </div>

        {/* Subsequent images (up to 4 more) */}
        {images.slice(1, 5).map((url, i) => {
          // With exactly 4 photos the last one spans the bottom-right pair.
          const isWideBottom = occupied === 4 && i === 2;

          return (
            <div
              key={`${url}-${i}`}
              className={cn(
                "relative min-h-0 overflow-hidden group bg-secondary",
                isWideBottom && "sm:col-span-2",
              )}
            >
              <Image
                src={url}
                alt={`${title} - Photo ${i + 2}`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(min-width: 1024px) 20vw, 50vw"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
            </div>
          );
        })}
      </Link>

      {images.length > 1 && (
        <Button
          variant="secondary"
          size="sm"
          className={cn(
            "absolute bottom-3 right-3 h-9 gap-2 rounded-full bg-card/95 px-3.5 font-medium text-foreground shadow-[0_4px_14px_-6px_rgba(42,59,46,0.35)] hover:bg-card sm:bottom-4 sm:right-4",
            images.length <= 5 && "sm:hidden",
          )}
          asChild
        >
          <Link href={photosHref}>
            <ImageIcon className="size-4" strokeWidth={1.75} />
            <span className="sm:hidden">{images.length} photos</span>
            <span className="max-sm:hidden">Show all {images.length} photos</span>
          </Link>
        </Button>
      )}
    </div>
  );
}
