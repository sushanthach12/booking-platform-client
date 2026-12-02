import {
  Car,
  Droplets,
  Flame,
  Tv,
  Utensils,
  Waves,
  Wifi,
  Wind,
  type LucideIcon,
} from "lucide-react";

/** Nightly price slider bounds (INR). The full range means "any price". */
export const PRICE_BOUNDS: readonly [number, number] = [0, 10000];
export const PRICE_STEP = 100;

export const PROPERTY_TYPE_OPTIONS = [
  { id: "apartment", label: "Apartment" },
  { id: "house", label: "House" },
  { id: "condo", label: "Condo" },
  { id: "villa", label: "Villa" },
  { id: "studio", label: "Studio" },
  { id: "loft", label: "Loft" },
] as const;

export const AMENITY_OPTIONS: readonly {
  id: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "wifi", label: "Wi-Fi", icon: Wifi },
  { id: "kitchen", label: "Kitchen", icon: Utensils },
  { id: "parking", label: "Free parking", icon: Car },
  { id: "air_conditioning", label: "Air conditioning", icon: Wind },
  { id: "washer", label: "Washer", icon: Droplets },
  { id: "tv", label: "TV", icon: Tv },
  { id: "pool", label: "Pool", icon: Waves },
  { id: "heating", label: "Heating", icon: Flame },
];

export const RATING_STEPS = ["Any", "3.0+", "3.5+", "4.0+", "4.5+"] as const;

/** Display label for a property type id (falls back to the raw id). */
export const propertyTypeLabel = (id: string) =>
  PROPERTY_TYPE_OPTIONS.find((o) => o.id === id)?.label ?? id;

/** Display label for an amenity id (falls back to the raw id). */
export const amenityLabel = (id: string) =>
  AMENITY_OPTIONS.find((o) => o.id === id)?.label ?? id;
