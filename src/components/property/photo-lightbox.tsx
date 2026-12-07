"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const NAV_CLASS =
  "flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:pointer-events-none disabled:opacity-30";

/** Over the photo on phones the buttons need a dark backing to stay visible. */
const SIDE_NAV_CLASS = cn(
  NAV_CLASS,
  "absolute z-10 bg-black/45 backdrop-blur-sm sm:static sm:bg-white/10 sm:backdrop-blur-none",
);

/** Horizontal travel, in px, before a touch counts as a swipe. */
const SWIPE_THRESHOLD = 50;

interface PhotoLightboxProps {
  images: string[];
  title: string;
  /** Index of the open photo, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/**
 * Full-screen photo viewer. Arrow keys, swipes and the side buttons step
 * through the photos; Escape or the close button returns to the grid. The
 * neighbouring photos are mounted (hidden) so stepping never flashes blank.
 */
export function PhotoLightbox({
  images,
  title,
  index,
  onIndexChange,
}: PhotoLightboxProps) {
  const open = index !== null;
  const current = index ?? 0;
  const hasPrev = current > 0;
  const hasNext = current < images.length - 1;
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft" && hasPrev) onIndexChange(current - 1);
      if (e.key === "ArrowRight" && hasNext) onIndexChange(current + 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, current, hasPrev, hasNext, onIndexChange]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onIndexChange(null)}>
      <DialogContent className="left-0 top-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-[#141a15] p-0 text-white shadow-none data-[state=closed]:zoom-out-100 data-[state=open]:zoom-in-100 sm:rounded-none">
        <DialogTitle className="sr-only">{title} photos</DialogTitle>
        <DialogDescription className="sr-only">
          Use the left and right arrow keys, or swipe, to move between photos.
        </DialogDescription>

        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <DialogClose className={NAV_CLASS} aria-label="Close photo viewer">
            <X className="size-5" strokeWidth={1.75} />
          </DialogClose>
          <p
            className="text-sm font-medium tabular-nums text-white/80"
            aria-live="polite"
          >
            {current + 1} / {images.length}
          </p>
          <span className="size-11" aria-hidden />
        </div>

        <div className="relative flex min-h-0 flex-1 items-center gap-4 px-2 pb-6 sm:px-6 sm:pb-10">
          <button
            type="button"
            onClick={() => onIndexChange(current - 1)}
            disabled={!hasPrev}
            aria-label="Previous photo"
            className={cn(SIDE_NAV_CLASS, "left-3")}
          >
            <ChevronLeft className="size-5" strokeWidth={1.75} />
          </button>

          <div
            className="relative h-full min-w-0 flex-1 touch-pan-y select-none"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const start = touchStartX.current;
              touchStartX.current = null;
              const end = e.changedTouches[0]?.clientX;
              if (start === null || end === undefined) return;
              const dx = end - start;
              if (Math.abs(dx) < SWIPE_THRESHOLD) return;
              if (dx < 0 && hasNext) onIndexChange(current + 1);
              if (dx > 0 && hasPrev) onIndexChange(current - 1);
            }}
          >
            {open &&
              [current - 1, current, current + 1]
                .filter((i) => i >= 0 && i < images.length)
                .map((i) => (
                  <Image
                    key={images[i]}
                    src={images[i]}
                    alt={
                      i === current
                        ? `${title}, photo ${i + 1} of ${images.length}`
                        : ""
                    }
                    aria-hidden={i !== current}
                    fill
                    sizes="100vw"
                    draggable={false}
                    loading="eager"
                    fetchPriority={i === current ? "high" : "low"}
                    className={cn(
                      "object-contain transition-opacity duration-200 ease-out motion-reduce:transition-none",
                      i === current
                        ? "opacity-100"
                        : "pointer-events-none opacity-0",
                    )}
                  />
                ))}
          </div>

          <button
            type="button"
            onClick={() => onIndexChange(current + 1)}
            disabled={!hasNext}
            aria-label="Next photo"
            className={cn(SIDE_NAV_CLASS, "right-3")}
          >
            <ChevronRight className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
