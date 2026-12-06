"use client";

import { cn } from "@/lib/utils";
import { Star, Trash2 } from "lucide-react";
import Image from "next/image";

interface PhotoTileProps {
  url: string;
  /** Position in the host's order; 0 is the cover. */
  index: number;
  disabled?: boolean;
  onOpen: () => void;
  onMakeCover: () => void;
  onRemove: () => void;
}

const ACTION_CLASS =
  "flex h-9 items-center gap-1.5 rounded-full bg-background/95 px-3 text-sm font-medium text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.18)] transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30";

/**
 * One uploaded photo: opens the preview on click, with always-visible
 * "Set as cover" and remove actions (hover-only controls fail on touch).
 */
export function PhotoTile({
  url,
  index,
  disabled,
  onOpen,
  onMakeCover,
  onRemove,
}: PhotoTileProps) {
  const isCover = index === 0;
  const label = isCover ? "Cover photo" : `Photo ${index + 1}`;

  return (
    <li
      className={cn(
        "group relative overflow-hidden rounded-2xl bg-muted",
        isCover ? "col-span-2 aspect-4/3 sm:row-span-2" : "aspect-4/3",
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${label.toLowerCase()} larger`}
        className="absolute inset-0 outline-none focus-visible:ring-[3px] focus-visible:ring-primary/40 focus-visible:ring-inset"
      >
        <Image
          src={url}
          alt={label}
          fill
          loading={isCover ? "eager" : "lazy"}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          sizes={
            isCover
              ? "(min-width: 768px) 480px, 100vw"
              : "(min-width: 768px) 240px, 50vw"
          }
        />
      </button>

      {isCover && (
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-background/95 px-3 py-1 text-sm font-medium text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.18)]">
          Cover photo
        </span>
      )}

      {!disabled && (
        <div className="absolute top-2.5 right-2.5 flex gap-1.5">
          {!isCover && (
            <button
              type="button"
              onClick={onMakeCover}
              aria-label={`Make photo ${index + 1} the cover`}
              title="Set as cover"
              className={cn(
                ACTION_CLASS,
                "w-9 justify-center px-0 hover:text-primary",
              )}
            >
              <Star className="size-4" aria-hidden />
            </button>
          )}
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${label.toLowerCase()}`}
            title="Remove"
            className={cn(
              ACTION_CLASS,
              "w-9 justify-center px-0 hover:text-destructive",
            )}
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </li>
  );
}
