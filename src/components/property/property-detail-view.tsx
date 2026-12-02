"use client";

import {
  ArrowUpDown,
  Bath,
  BedDouble,
  Camera,
  Car,
  CheckCircle2,
  Droplets,
  Heart,
  Home,
  MapPin,
  Monitor,
  Share2,
  ShieldAlert,
  Star,
  Tv,
  Users,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { useState } from "react";

import { Separator } from "@/components/ui/separator";
import { useWishlistToggle } from "@/domain/hooks/use-wishlist-toggle";
import { cn } from "@/lib/utils";
import type { PropertyDetailViewState } from "@/lib/utils/map-property";
import { toastError, toastSuccess } from "@/lib/utils/toast";
import UserAvatar from "../shared/user-avatar";
import { BookingWidget } from "./booking-widget";
import { ImageGallery } from "./image-gallery";
import {
  HouseRulesSection,
  LocationSection,
  ReviewsSection,
  SectionHeading,
  reviewLabel,
} from "./property-detail-sections";

const AMENITY_ICONS: Array<{
  match: RegExp;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { match: /kitchen/i, Icon: UtensilsCrossed },
  { match: /wifi|wi-fi|wireless/i, Icon: Wifi },
  { match: /parking|car/i, Icon: Car },
  { match: /tv|television/i, Icon: Tv },
  { match: /workspace|desk|work/i, Icon: Monitor },
  { match: /wash|laundry|washer/i, Icon: Droplets },
  { match: /carbon|co alarm/i, Icon: ShieldAlert },
  { match: /smoke alarm|detector/i, Icon: ShieldAlert },
  { match: /camera|security/i, Icon: Camera },
  { match: /lift|elevator/i, Icon: ArrowUpDown },
];

/** Descriptions longer than this get clamped behind a "Read more" toggle. */
const DESCRIPTION_CLAMP_CHARS = 320;
const AMENITY_PREVIEW_COUNT = 10;

function getAmenityIcon(amenity: string) {
  return (
    AMENITY_ICONS.find(({ match }) => match.test(amenity))?.Icon ?? CheckCircle2
  );
}

/** "1 bedroom", "2 bathrooms"; drops trailing ".0" from decimal counts. */
function countLabel(value: number | undefined, noun: string): string | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return `${Number.isInteger(n) ? n : n.toFixed(1)} ${noun}${n === 1 ? "" : "s"}`;
}

function StatPill({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-muted px-3.5 py-2 text-sm font-medium text-foreground">
      <Icon className="size-4 shrink-0 text-terracotta" />
      {label}
    </div>
  );
}

/** Share via the native sheet where available, else copy the link. */
async function shareProperty(title: string) {
  const url = window.location.href;
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toastSuccess("Link copied");
  } catch (error) {
    // The user dismissing the native share sheet is not an error.
    if (error instanceof DOMException && error.name === "AbortError") return;
    toastError(error, "Couldn't share this link. Copy it from the address bar.");
  }
}

export type InitialDateRange = { from: Date; to: Date };

interface PropertyDetailViewProps {
  state: PropertyDetailViewState;
  /** Pre-fill booking widget dates from URL (e.g. from search). */
  initialDateRange?: InitialDateRange;
}

/** Guest-facing property detail page: gallery, facts, booking widget, policies, map. */
export function PropertyDetailView({
  state,
  initialDateRange,
}: PropertyDetailViewProps) {
  const {
    wishlisted: isFavorited,
    loading: wishlistLoading,
    toggle: toggleWishlist,
    isAuthed,
  } = useWishlistToggle(state.id);
  const [descExpanded, setDescExpanded] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);

  const amenities = state.amenities ?? [];
  const visibleAmenities = showAllAmenities
    ? amenities
    : amenities.slice(0, AMENITY_PREVIEW_COUNT);
  const descriptionIsLong =
    (state.description?.length ?? 0) > DESCRIPTION_CLAMP_CHARS;
  const stats = [
    { icon: Users, label: countLabel(state.maxGuests, "guest") },
    { icon: BedDouble, label: countLabel(state.bedrooms, "bedroom") },
    { icon: Bath, label: countLabel(state.bathrooms, "bathroom") },
    {
      icon: Home,
      label: state.type
        ? state.type.charAt(0).toUpperCase() + state.type.slice(1)
        : null,
    },
  ].filter((s): s is { icon: typeof Users; label: string } => Boolean(s.label));

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-start justify-between gap-3 pb-4 pt-6">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <MapPin className="size-3 shrink-0 text-terracotta" />
              <span>{state.location}</span>
            </div>

            <h1 className="text-2xl font-bold leading-tight text-foreground text-balance lg:text-4xl">
              {state.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              {(state.reviewCount ?? 0) > 0 ? (
                <div className="flex items-center gap-1 text-sm">
                  <Star className="size-4 fill-warm-accent text-warm-accent" />
                  <span className="font-semibold text-foreground tabular-nums">
                    {state.rating.toFixed(1)}
                  </span>
                  <span className="text-muted-foreground">
                    ({reviewLabel(state.reviewCount ?? 0)})
                  </span>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">New listing</span>
              )}
              {state.isSuperhost && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-semibold text-foreground">
                  <CheckCircle2 className="size-3" />
                  Superhost
                </span>
              )}
            </div>
          </div>

          <div className="mt-1 flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => shareProperty(state.title)}
              className="flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Share2 className="size-3.5" />
              Share
            </button>
            {isAuthed && (
              <button
                type="button"
                onClick={toggleWishlist}
                disabled={wishlistLoading}
                aria-pressed={isFavorited}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                  isFavorited
                    ? "bg-primary-subtle text-foreground"
                    : "bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Heart
                  className={cn(
                    "size-3.5",
                    isFavorited && "fill-terracotta text-terracotta",
                  )}
                />
                {isFavorited ? "Saved" : "Save"}
              </button>
            )}
          </div>
        </header>

        <section className="pb-6">
          <ImageGallery
            propertyId={state.id}
            images={state.images}
            title={state.title}
          />
        </section>

        {stats.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-8">
            {stats.map((s) => (
              <StatPill key={s.label} icon={s.icon} label={s.label} />
            ))}
          </div>
        )}

        <div className="grid items-start gap-10 pb-16 lg:grid-cols-[1fr_360px] lg:gap-16">
          <div className="space-y-10">
            <section className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
              <UserAvatar
                image={state.hostImage ?? ""}
                name={state.hostName}
                size="lg"
              />
              <div>
                <p className="font-semibold text-foreground">
                  Hosted by {state.hostName}
                </p>
                {state.isSuperhost && (
                  <p className="mt-0.5 text-sm text-muted-foreground">Superhost</p>
                )}
              </div>
            </section>

            {state.description && (
              <>
                <Separator />
                <section>
                  <SectionHeading>About this place</SectionHeading>
                  <p
                    className={cn(
                      "max-w-prose whitespace-pre-line text-sm leading-relaxed text-muted-foreground lg:text-base",
                      descriptionIsLong && !descExpanded && "line-clamp-4",
                    )}
                  >
                    {state.description}
                  </p>
                  {descriptionIsLong && (
                    <button
                      type="button"
                      onClick={() => setDescExpanded((p) => !p)}
                      aria-expanded={descExpanded}
                      className="mt-3 text-sm font-semibold text-foreground underline underline-offset-4 decoration-terracotta transition-colors hover:text-terracotta"
                    >
                      {descExpanded ? "Show less" : "Read more"}
                    </button>
                  )}
                </section>
              </>
            )}

            {amenities.length > 0 && (
              <>
                <Separator />
                <section>
                  <SectionHeading>What this place offers</SectionHeading>
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {visibleAmenities.map((amenity, i) => {
                      const Icon = getAmenityIcon(amenity);
                      return (
                        <li
                          key={`${amenity}-${i}`}
                          className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm text-foreground"
                        >
                          <Icon className="size-4 shrink-0 text-terracotta" />
                          {amenity}
                        </li>
                      );
                    })}
                  </ul>
                  {amenities.length > AMENITY_PREVIEW_COUNT && (
                    <button
                      type="button"
                      onClick={() => setShowAllAmenities((p) => !p)}
                      className="mt-4 text-sm font-semibold text-foreground underline underline-offset-4 decoration-terracotta transition-colors hover:text-terracotta"
                    >
                      {showAllAmenities
                        ? "Show less"
                        : `Show all ${amenities.length} amenities`}
                    </button>
                  )}
                </section>
              </>
            )}
          </div>

          <aside className="lg:sticky lg:top-20 lg:self-start">
            <BookingWidget property={state} initialDateRange={initialDateRange} />
          </aside>
        </div>

        <div className="space-y-6 pb-20">
          <ReviewsSection rating={state.rating} reviewCount={state.reviewCount} />
          <HouseRulesSection
            cancellationPolicy={state.cancellationPolicy}
            checkInTime={state.checkInTime}
            checkOutTime={state.checkOutTime}
          />
          <LocationSection
            location={state.location}
            coordinates={state.coordinates}
          />
        </div>
      </div>
    </div>
  );
}
