"use client";

import { ArrowLeft, Heart, Share2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { DefaultPropertyIcon } from "@/components/shared/icons/default-property-icon";
import { Button } from "@/components/ui/button";
import { useWishlistToggle } from "@/domain/hooks/use-wishlist-toggle";
import { cn } from "@/lib/utils";
import { PhotoLightbox } from "./photo-lightbox";
import { shareProperty } from "./property-detail-header";

const ACTION_CLASS =
  "inline-flex size-10 items-center justify-center gap-1.5 rounded-full bg-background-muted text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 sm:h-10 sm:w-auto sm:px-4";

interface PhotoTourProps {
  propertyId: string;
  images: string[];
  title: string;
}

/**
 * Every photo of a listing in an editorial grid: one wide photo, then a pair,
 * repeating. Any photo opens the full-screen viewer.
 */
export default function PhotoTour({ propertyId, images, title }: PhotoTourProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { wishlisted, loading, toggle, isAuthed } = useWishlistToggle(propertyId);
  const listingHref = `/properties/${propertyId}`;
  const count = images.length;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            href={listingHref}
            aria-label="Back to the listing"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background-muted text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-5" strokeWidth={1.75} />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-[17px] font-medium tracking-[-0.015em] text-foreground sm:text-lg">
              {title}
            </h1>
            <p className="text-[13px] text-muted-foreground">
              {count === 1 ? "1 photo" : `${count} photos`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => shareProperty(title)} className={ACTION_CLASS}>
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
                  className={cn("size-4", wishlisted && "fill-terracotta text-terracotta")}
                  strokeWidth={1.75}
                  aria-hidden
                />
                <span className="max-sm:sr-only">{wishlisted ? "Saved" : "Save"}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {count === 0 ? (
          <div className="flex flex-col items-center rounded-[22px] bg-background-muted px-6 py-16 text-center">
            <DefaultPropertyIcon size="xl" />
            <p className="mt-4 font-display text-lg font-medium text-foreground">No photos yet</p>
            <p className="mt-1 text-[15px] text-muted-foreground">
              The host hasn&apos;t added photos of this place.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:gap-3">
            {images.map((url, i) => {
              // Every third photo (and a trailing odd one) runs full width.
              const wide = i % 3 === 0 || (i === count - 1 && i % 3 === 1);
              return (
                <li key={`${url}-${i}`} className={wide ? "col-span-2" : undefined}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(i)}
                    aria-label={`Open photo ${i + 1} of ${count}`}
                    className={cn(
                      "group relative block w-full overflow-hidden rounded-[16px] bg-background-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      wide ? "aspect-3/2" : "aspect-4/3",
                    )}
                  >
                    <Image
                      src={url}
                      alt={`${title}, photo ${i + 1}`}
                      fill
                      sizes={wide ? "(min-width: 1024px) 1024px, 100vw" : "(min-width: 1024px) 512px, 50vw"}
                      loading={i < 3 ? "eager" : "lazy"}
                      className="object-cover transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.02] group-hover:brightness-95 motion-reduce:transition-none"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-12 flex justify-center">
          <Button asChild variant="outline" className="h-11 gap-2 rounded-[14px] px-5 text-[15px] font-medium">
            <Link href={listingHref}>
              <ArrowLeft className="size-4" strokeWidth={1.75} />
              Back to the listing
            </Link>
          </Button>
        </div>
      </main>

      <PhotoLightbox images={images} title={title} index={openIndex} onIndexChange={setOpenIndex} />
    </div>
  );
}
