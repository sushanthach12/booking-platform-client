"use client";

import type { PropertyDetailViewState } from "@/lib/utils/map-property";
import { BookingWidget } from "./booking-widget";
import { ImageGallery } from "./image-gallery";
import { MobileReserveBar } from "./mobile-reserve-bar";
import { PropertyDetailHeader } from "./property-detail-header";
import {
  AboutSection,
  HouseRulesSection,
  LocationSection,
  ReviewsSection,
} from "./property-detail-sections";
import { AmenitiesSection, PropertyOverview } from "./property-overview";

export type InitialDateRange = { from: Date; to: Date };

interface PropertyDetailViewProps {
  state: PropertyDetailViewState;
  /** Pre-fill booking widget dates from URL (e.g. from search). */
  initialDateRange?: InitialDateRange;
}

/**
 * Guest-facing property detail page. Title and gallery span the page; below
 * them the listing reads as one column of divided sections beside a sticky
 * booking widget, with the map full width at the end.
 */
export function PropertyDetailView({ state, initialDateRange }: PropertyDetailViewProps) {
  const amenities = state.amenities ?? [];

  return (
    <div className="bg-background pb-24 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PropertyDetailHeader
          id={state.id}
          title={state.title}
          location={state.location}
          rating={state.rating}
          reviewCount={state.reviewCount}
        />

        <ImageGallery propertyId={state.id} images={state.images} title={state.title} />

        <div className="grid items-start gap-x-20 pt-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:pt-10">
          <div className="divide-y divide-border">
            <PropertyOverview state={state} />
            {state.description && <AboutSection description={state.description} />}
            {amenities.length > 0 && <AmenitiesSection amenities={amenities} />}
            <ReviewsSection rating={state.rating} reviewCount={state.reviewCount} />
            <HouseRulesSection
              cancellationPolicy={state.cancellationPolicy}
              checkInTime={state.checkInTime}
              checkOutTime={state.checkOutTime}
            />
          </div>

          <aside id="reserve" className="scroll-mt-24 pb-10 lg:sticky lg:top-24 lg:pb-0">
            <BookingWidget property={state} initialDateRange={initialDateRange} />
          </aside>
        </div>

        <LocationSection location={state.location} coordinates={state.coordinates} />
      </div>

      <MobileReserveBar amount={state.pricing.amount} currency={state.pricing.currency} />
    </div>
  );
}
