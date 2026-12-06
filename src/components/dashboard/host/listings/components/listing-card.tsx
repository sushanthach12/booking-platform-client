import { PropertyThumb } from "@/components/shared/property-thumb";
import { Skeleton } from "@/components/ui/skeleton";
import type { HostListingSummary } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { format, isValid, parseISO } from "date-fns";
import { ArrowRight, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { isDraft, isPaused } from "../hooks/use-listings";

type ListingState = "live" | "paused" | "draft";

const STATE: Record<
  ListingState,
  { label: string; pill: string; dot: string }
> = {
  live: {
    label: "Live",
    pill: "bg-primary-subtle text-primary-dark",
    dot: "bg-primary",
  },
  paused: {
    label: "Paused",
    pill: "bg-card text-muted-foreground",
    dot: "bg-muted-subtle",
  },
  draft: {
    label: "Draft",
    pill: "bg-warm-accent-subtle text-foreground",
    dot: "bg-warm-accent",
  },
};

function stateOf(status?: string): ListingState {
  if (isDraft(status)) return "draft";
  if (isPaused(status)) return "paused";
  return "live";
}

function addedOn(iso?: string): string | null {
  if (!iso) return null;
  const date = parseISO(iso);
  return isValid(date) ? format(date, "d MMM yyyy") : null;
}

/**
 * A host's listing in the dashboard grid. Same matte frame as the guest
 * booking cards (frame 22px = image 16px + 6px padding). Live and paused
 * listings open the listing page; drafts go back into the listing wizard.
 */
export function ListingCard({
  listing,
  eager = false,
}: {
  listing: HostListingSummary;
  eager?: boolean;
}) {
  const state = stateOf(listing.status);
  const meta = STATE[state];
  const draft = state === "draft";
  const href = draft
    ? `/become-host?draftId=${listing.id}`
    : `/dashboard/host/listings/${listing.id}`;
  const added = addedOn(listing.createdAt);

  return (
    <article className="group relative flex h-full flex-col rounded-[22px] bg-background-muted p-1.5 transition-colors hover:bg-muted has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2">
      <div className="relative aspect-16/10 overflow-hidden rounded-[16px] bg-muted shadow-[0_1px_2px_rgba(42,59,46,0.08),0_4px_12px_-6px_rgba(42,59,46,0.18)] ring-1 ring-foreground/5">
        <PropertyThumb
          src={listing.coverImage}
          alt=""
          eager={eager}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className={cn(
            "transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none",
            state === "paused" && "grayscale-[0.5]",
          )}
        />
        <span
          className={cn(
            "absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 ring-black/5",
            meta.pill,
          )}
        >
          <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
          {meta.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-3">
        <h3 className="truncate text-[15px] font-semibold leading-snug text-foreground">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 after:rounded-[22px]"
          >
            {listing.title}
          </Link>
        </h3>
        <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted-foreground">
          <MapPin
            className="size-3.5 shrink-0"
            strokeWidth={1.75}
            aria-hidden
          />
          <span className="truncate">
            {listing.location ?? "No address yet"}
          </span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          {draft ? (
            <p className="text-xs text-muted-foreground">
              {added ? `Started ${added}` : "Not finished"}
            </p>
          ) : (
            <div className="min-w-0">
              {listing.basePrice != null ? (
                <p className="text-xs text-muted-foreground">
                  <span className="mr-1 text-[15px] font-semibold text-foreground">
                    {formatCurrency(
                      listing.basePrice,
                      listing.currency ?? "INR",
                    )}
                  </span>
                  night
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">No price set</p>
              )}
              {added && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Added {added}
                </p>
              )}
            </div>
          )}

          {draft ? (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
              Finish listing
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          ) : listing.rating != null ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-sm text-foreground">
              <Star
                className="size-3.5 fill-warm-accent text-warm-accent"
                aria-hidden
              />
              {listing.rating.toFixed(1)}
              <span className="text-muted-foreground">
                ({listing.reviewCount})
              </span>
            </span>
          ) : (
            <span className="shrink-0 text-xs text-muted-foreground">
              No reviews yet
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/** Placeholder with the card's exact shape, so the grid doesn't jump on load. */
export function ListingCardSkeleton() {
  return (
    <div className="rounded-[22px] bg-background-muted p-1.5" aria-hidden>
      <Skeleton className="aspect-16/10 rounded-[16px] bg-foreground/[0.07]" />
      <div className="space-y-2 px-2.5 pb-2 pt-3">
        <Skeleton className="h-4 w-2/3 rounded bg-foreground/[0.07]" />
        <Skeleton className="h-3.5 w-1/3 rounded bg-foreground/[0.07]" />
        <div className="flex justify-between pt-4">
          <Skeleton className="h-4 w-1/4 rounded bg-foreground/[0.07]" />
          <Skeleton className="h-3.5 w-1/5 rounded bg-foreground/[0.07]" />
        </div>
      </div>
    </div>
  );
}
