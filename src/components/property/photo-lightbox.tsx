"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const NAV_CLASS =
  "flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:pointer-events-none disabled:opacity-30";

interface PhotoLightboxProps {
  images: string[];
  title: string;
  /** Index of the open photo, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/**
 * Full-screen photo viewer. Arrow keys and the side buttons step through the
 * photos; Escape or the close button returns to the grid.
 */
export function PhotoLightbox({ images, title, index, onIndexChange }: PhotoLightboxProps) {
  const open = index !== null;
  const current = index ?? 0;
  const hasPrev = current > 0;
  const hasNext = current < images.length - 1;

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
      <DialogContent className="left-0 top-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-[#141a15] p-0 text-white shadow-none sm:rounded-none">
        <DialogTitle className="sr-only">{title} photos</DialogTitle>
        <DialogDescription className="sr-only">
          Use the left and right arrow keys to move between photos.
        </DialogDescription>

        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <DialogClose className={NAV_CLASS} aria-label="Close photo viewer">
            <X className="size-5" strokeWidth={1.75} />
          </DialogClose>
          <p className="text-sm font-medium tabular-nums text-white/80" aria-live="polite">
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
            className={`${NAV_CLASS} absolute left-3 z-10 sm:static`}
          >
            <ChevronLeft className="size-5" strokeWidth={1.75} />
          </button>

          <div className="relative h-full min-w-0 flex-1">
            {open && (
              <Image
                key={images[current]}
                src={images[current]}
                alt={`${title}, photo ${current + 1} of ${images.length}`}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            )}
          </div>

          <button
            type="button"
            onClick={() => onIndexChange(current + 1)}
            disabled={!hasNext}
            aria-label="Next photo"
            className={`${NAV_CLASS} absolute right-3 z-10 sm:static`}
          >
            <ChevronRight className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
