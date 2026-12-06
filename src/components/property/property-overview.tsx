"use client";

import {
  ArrowUpDown,
  Camera,
  Car,
  CheckCircle2,
  Droplets,
  Monitor,
  ShieldAlert,
  Tv,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { PropertyDetailViewState } from "@/lib/utils/map-property";
import UserAvatar from "../shared/user-avatar";
import { SectionHeading } from "./property-detail-sections";

type IconType = React.ComponentType<{ className?: string; strokeWidth?: number }>;

const AMENITY_ICONS: Array<{ match: RegExp; Icon: IconType }> = [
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

const AMENITY_PREVIEW_COUNT = 10;

function getAmenityIcon(amenity: string): IconType {
  return AMENITY_ICONS.find(({ match }) => match.test(amenity))?.Icon ?? CheckCircle2;
}

/** "1 bedroom", "2 bathrooms"; drops trailing ".0" from decimal counts. */
function countLabel(value: number | undefined, noun: string): string | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return `${Number.isInteger(n) ? n : n.toFixed(1)} ${noun}${n === 1 ? "" : "s"}`;
}

/**
 * Who hosts the place and what it holds: "Condo hosted by Asha", then the
 * capacity facts as one quiet line.
 */
export function PropertyOverview({
  state,
}: {
  state: Pick<
    PropertyDetailViewState,
    "type" | "hostName" | "hostImage" | "isSuperhost" | "maxGuests" | "bedrooms" | "beds" | "bathrooms"
  >;
}) {
  const kind = state.type ? state.type.charAt(0).toUpperCase() + state.type.slice(1) : null;
  const facts = [
    countLabel(state.maxGuests, "guest"),
    countLabel(state.bedrooms, "bedroom"),
    countLabel(state.beds, "bed"),
    countLabel(state.bathrooms, "bathroom"),
  ].filter(Boolean);

  return (
    <section className="flex items-center justify-between gap-5 pb-8">
      <div className="min-w-0">
        <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-foreground sm:text-[22px]">
          {kind ? `${kind} hosted by ${state.hostName}` : `Hosted by ${state.hostName}`}
        </h2>
        {facts.length > 0 && (
          <p className="mt-1.5 text-[15px] text-muted-foreground">{facts.join(" · ")}</p>
        )}
        {state.isSuperhost && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-warm-accent-subtle px-2.5 py-1 text-xs font-semibold text-warm-accent-foreground">
            <CheckCircle2 className="size-3.5" aria-hidden />
            Superhost
          </p>
        )}
      </div>
      <UserAvatar image={state.hostImage ?? ""} name={state.hostName} size="lg" />
    </section>
  );
}

/** Amenity list in two columns; long lists collapse behind a toggle. */
export function AmenitiesSection({ amenities }: { amenities: string[] }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? amenities : amenities.slice(0, AMENITY_PREVIEW_COUNT);

  return (
    <section className="py-8">
      <SectionHeading>What this place offers</SectionHeading>
      <ul className="grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
        {visible.map((amenity, i) => {
          const Icon = getAmenityIcon(amenity);
          return (
            <li
              key={`${amenity}-${i}`}
              className="flex items-center gap-3.5 text-[15px] text-foreground"
            >
              <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.5} />
              {amenity}
            </li>
          );
        })}
      </ul>
      {amenities.length > AMENITY_PREVIEW_COUNT && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowAll((p) => !p)}
          aria-expanded={showAll}
          className="mt-6 h-11 rounded-[14px] px-5 text-sm font-medium"
        >
          {showAll ? "Show fewer amenities" : `Show all ${amenities.length} amenities`}
        </Button>
      )}
    </section>
  );
}
