"use client";

import {
  GUEST_PRIMARY_BUTTON_CLASS,
} from "@/components/dashboard/guest/guest-page-parts";
import { Button } from "@/components/ui/button";
import type {
  HostBookingSummary,
  HostListingSummary,
  IBecomeHostPropertyFormData,
} from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { ArrowRight, ExternalLink, Pause, Pencil, Play, Star } from "lucide-react";
import Link from "next/link";
import { totalEarned, upcomingCount } from "../utils/listing-stats";
import { ListingPhotos } from "./listing-photos";
import { ListingStatusPill, listingState } from "./listing-status-pill";

interface ListingHeroProps {
  propertyId: string;
  form: IBecomeHostPropertyFormData;
  summary: HostListingSummary | null;
  bookings: HostBookingSummary[];
  reviewCount: number;
  onToggleStatus: () => void;
}

const OUTLINE_BUTTON = "h-11 rounded-xl px-4";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 truncate text-lg font-semibold tabular-nums text-foreground">
        {children}
      </dd>
    </div>
  );
}

/**
 * Top of the listing page: status, title and the actions a host takes most
 * (pause / turn on, edit, view as a guest), the photos, and four plain facts.
 */
export function ListingHero({
  propertyId,
  form,
  summary,
  bookings,
  reviewCount,
  onToggleStatus,
}: ListingHeroProps) {
  const state = listingState(summary?.status);
  const editHref = `/dashboard/host/listings/${propertyId}/edit`;
  const currency = form.currency || summary?.currency || "INR";
  const location =
    summary?.location ?? ([form.city, form.state].filter(Boolean).join(", ") || null);
  const rating = summary?.rating;

  return (
    <section aria-label="Listing summary">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-balance font-display text-[clamp(28px,3vw,36px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
              {form.title || "Untitled listing"}
            </h1>
            <ListingStatusPill state={state} />
          </div>
          <p className="mt-1.5 text-[15px] capitalize text-muted-foreground">
            {[location ?? "No address yet", form.propertyType].filter(Boolean).join(" · ")}
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          {state === "live" && (
            <Button asChild variant="ghost" className={OUTLINE_BUTTON}>
              <Link href={`/properties/${propertyId}`} target="_blank" rel="noopener">
                <ExternalLink className="size-4" aria-hidden />
                <span className="sm:hidden">Preview</span>
                <span className="hidden sm:inline">View as guest</span>
              </Link>
            </Button>
          )}
          {state !== "draft" && (
            <Button variant="outline" className={OUTLINE_BUTTON} onClick={onToggleStatus}>
              {state === "paused" ? (
                <Play className="size-4" aria-hidden />
              ) : (
                <Pause className="size-4" aria-hidden />
              )}
              {state === "paused" ? "Turn on" : "Pause"}
            </Button>
          )}
          <Button asChild className={cn(GUEST_PRIMARY_BUTTON_CLASS, "flex-1 sm:flex-none")}>
            <Link href={state === "draft" ? `/become-host?draftId=${propertyId}` : editHref}>
              {state === "draft" ? (
                <>
                  Finish listing
                  <ArrowRight className="size-4" aria-hidden />
                </>
              ) : (
                <>
                  <Pencil className="size-4" aria-hidden />
                  Edit listing
                </>
              )}
            </Link>
          </Button>
        </div>
      </header>

      {state !== "live" && (
        <p
          role="status"
          className="mt-6 rounded-[18px] bg-warm-accent-subtle px-4 py-3 text-sm text-foreground"
        >
          {state === "paused"
            ? "This listing is paused. Guests can't find or book it until you turn it back on."
            : "This listing isn't published yet. Finish the remaining steps to put it live."}
        </p>
      )}

      <div className="mt-6">
        <ListingPhotos images={form.images ?? []} title={form.title} editHref={editHref} />
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        <Fact label="Nightly rate">
          {form.basePrice ? formatCurrency(form.basePrice, currency) : "Not set"}
        </Fact>
        <Fact label="Rating">
          {rating != null && reviewCount > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <Star className="size-4 fill-warm-accent text-warm-accent" aria-hidden />
              {rating.toFixed(1)}
              <span className="text-sm font-normal text-muted-foreground">({reviewCount})</span>
            </span>
          ) : (
            <span className="text-base font-normal text-muted-foreground">No reviews yet</span>
          )}
        </Fact>
        <Fact label="Upcoming stays">{upcomingCount(bookings)}</Fact>
        <Fact label="Earned, all time">{formatCurrency(totalEarned(bookings), currency)}</Fact>
      </dl>
    </section>
  );
}
