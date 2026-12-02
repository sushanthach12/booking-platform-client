"use client";

import { Button } from "@/components/ui/button";
import type { PropertyEntity } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useNearbyLocation } from "./hooks/use-nearby-location";
import { LocationModal } from "./location-modal";
import { NearYouCard } from "./near-you-card";

/** Cards shown in the rail. */
const MAX_CARDS = 4;
/** Cards in the first row at the widest (4-column) layout load eagerly for LCP. */
const FIRST_ROW_COUNT = 4;
/** Type filters shown (excluding "All"); more than this adds noise. */
const MAX_TYPE_FILTERS = 4;
/** City shortcuts offered when a location has no listings. */
const MAX_CITY_SHORTCUTS = 6;

/**
 * "Stays near <city>" rail. The location is the heading and can always be
 * changed (picker accepts any typed place). Only real listings are rendered.
 */
export function NearYouSection({
  properties = [],
  cities = [],
  defaultLocation = "",
}: {
  properties?: PropertyEntity[];
  /** Cities (with active listings) offered in the location picker. */
  cities?: string[];
  /** Server-resolved default location for the heading. */
  defaultLocation?: string;
}) {
  const { location, properties: items, isLoading, error, changeLocation } =
    useNearbyLocation({
      initialLocation: defaultLocation,
      initialProperties: properties,
    });

  const [modalOpen, setModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const place = location.trim();

  const handleChangeLocation = async (next: string) => {
    setActiveFilter("All");
    await changeLocation(next);
  };

  const filterChips = useMemo(() => {
    const types = Array.from(
      new Set(items.map((p) => p.type).filter((t): t is string => Boolean(t))),
    ).slice(0, MAX_TYPE_FILTERS);
    return ["All", ...types];
  }, [items]);

  const filtered =
    activeFilter === "All" ? items : items.filter((p) => p.type === activeFilter);
  const visible = (filtered.length > 0 ? filtered : items).slice(0, MAX_CARDS);
  const isEmpty = items.length === 0 && !isLoading && !error;
  const cityShortcuts = cities
    .filter((c) => c.toLowerCase() !== place.toLowerCase())
    .slice(0, MAX_CITY_SHORTCUTS);

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-360 px-6 pt-10 pb-12 lg:px-12 lg:pt-14 lg:pb-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <h2 className="font-display text-section font-medium leading-tight tracking-[-0.02em] text-foreground">
              {place ? <>Stays near {place}</> : "Stays across India"}
            </h2>
            <Button
              variant="link"
              onClick={() => setModalOpen(true)}
              className="h-11 px-0 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Change location
            </Button>
            {isLoading && (
              <Loader2
                className="size-4 animate-spin text-muted-foreground"
                aria-label="Loading stays"
              />
            )}
          </div>

          {filterChips.length > 2 && (
            // Mobile: one row that scrolls sideways, bleeding to the screen
            // edges (px matches the container padding). `sm` and up: wraps.
            <div
              className="-mx-6 flex w-[calc(100%+3rem)] gap-2 overflow-x-auto px-6 py-1 scrollbar-hide sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0"
              role="group"
              aria-label="Filter by type"
            >
              {filterChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setActiveFilter(chip)}
                  aria-pressed={activeFilter === chip}
                  className={cn(
                    "h-10 shrink-0 rounded-full border px-4 text-sm font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeFilter === chip
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-foreground/30",
                  )}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
        </div>

        {error ? (
          <div className="rounded-[22px] bg-background-muted px-6 py-10 text-center">
            <p className="text-foreground">
              We couldn&apos;t load {place ? <>stays near {place}</> : "stays"}.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check your connection and try again.
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => handleChangeLocation(place)}
            >
              Try again
            </Button>
          </div>
        ) : isEmpty ? (
          <div className="rounded-[22px] bg-background-muted px-6 py-10 text-center">
            <p className="text-pretty text-foreground">
              {place ? <>Nothing listed near {place} yet.</> : "Nothing listed yet."}
            </p>
            {cityShortcuts.length > 0 ? (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  These cities have stays:
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {cityShortcuts.map((city) => (
                    <Button
                      key={city}
                      variant="outline"
                      onClick={() => handleChangeLocation(city)}
                    >
                      {city}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => setModalOpen(true)}
              >
                Choose another location
              </Button>
            )}
          </div>
        ) : (
          <div
            className={cn(
              "grid grid-cols-1 gap-3 transition-opacity sm:grid-cols-2 sm:gap-5 lg:grid-cols-4",
              isLoading && "opacity-50",
            )}
            aria-busy={isLoading}
          >
            {visible.map((property, index) => (
              <NearYouCard
                key={property.id}
                property={property}
                eager={index < FIRST_ROW_COUNT}
              />
            ))}
          </div>
        )}

        {!isEmpty && !error && (
          <div className="mt-10 flex justify-center">
            <Button asChild variant="outline" size="lg" className="rounded-xl bg-card">
              <Link href="/search">See all stays</Link>
            </Button>
          </div>
        )}
      </div>

      <LocationModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        cities={cities}
        current={location}
        onSelect={handleChangeLocation}
      />
    </section>
  );
}
