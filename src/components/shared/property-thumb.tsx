import { cn } from "@/lib/utils";
import { ImageOff } from "lucide-react";
import Image from "next/image";

/**
 * Property cover image with a neutral, branded fallback when the listing has
 * no photo. Fills its positioned parent; the parent sets aspect ratio and radius.
 */
export function PropertyThumb({
  src,
  alt,
  sizes,
  className,
  eager = false,
}: {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  /** Above-the-fold images: load immediately at high priority. */
  eager?: boolean;
}) {
  if (!src) {
    return (
      <div
        className="absolute inset-0 flex items-center justify-center bg-muted text-muted-subtle"
        role="img"
        aria-label={`${alt} (no photo yet)`}
      >
        <ImageOff className="size-6" aria-hidden />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={cn("object-cover", className)}
    />
  );
}
