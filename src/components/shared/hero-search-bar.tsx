"use client";

import { DateRangePicker } from "@/components/shared/date-range-picker";
import { GuestSelector } from "@/components/shared/guest-selector";
import { LocationSearchInput } from "@/components/search/location-search-input";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  selectSearchFilters,
  setDates,
  setGuests,
  setLocation,
  setLocationWithCoords,
} from "@/store/slices/search-slice";
import { format } from "date-fns";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import type { DateRange } from "react-day-picker";

/** White field tile; ring on hover, stronger ring while its control has focus. */
const TILE_CLASS =
  "relative min-w-0 rounded-[16px] bg-card px-4 py-3 ring-1 ring-transparent transition-shadow duration-150 hover:ring-foreground/15 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50";
const LABEL_CLASS = "flex items-center gap-1.5 text-xs font-medium text-muted-foreground";
/** Same size and weight for every field value; placeholders stay muted. */
const VALUE_SIZE_CLASS = "mt-1 h-6 w-full truncate text-[15px]";
const VALUE_CLASS = `${VALUE_SIZE_CLASS} font-medium text-foreground`;
/** Stretches a trigger's hit area over its whole tile; focus shows on the tile instead. */
const COVER_CLASS =
  "static outline-none focus-visible:ring-0 focus-visible:ring-offset-0 after:absolute after:inset-0 after:rounded-[16px]";

/** Landing-page search card: where on top, then when, guests and search. */
export function HeroSearchBar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const filters = useAppSelector(selectSearchFilters);

  const dateRange: DateRange | undefined = filters.checkIn
    ? { from: filters.checkIn, to: filters.checkOut ?? undefined }
    : undefined;

  const handleDateRangeChange = (range: DateRange | undefined) => {
    dispatch(
      setDates({ checkIn: range?.from ?? null, checkOut: range?.to ?? null }),
    );
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (filters.location && filters.location !== "Anywhere")
      params.set("location", filters.location);
    if (filters.latitude != null && filters.longitude != null) {
      params.set("lat", filters.latitude.toString());
      params.set("lng", filters.longitude.toString());
    }
    if (filters.checkIn)
      params.set("checkIn", format(filters.checkIn, "yyyy-MM-dd"));
    if (filters.checkOut)
      params.set("checkOut", format(filters.checkOut, "yyyy-MM-dd"));
    const total =
      filters.guests.adults + filters.guests.children + filters.guests.infants;
    if (total > 1) params.set("guests", total.toString());
    router.push(params.size ? `/search?${params}` : "/search");
  };

  return (
    // Matte frame like the listing cards: frame 22px = tile 16px + 6px padding.
    <div className="rounded-[22px] bg-background-muted p-1.5 shadow-[0_16px_40px_-20px_rgba(42,59,46,0.28)] ring-1 ring-border">
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-[1fr_1fr_auto]">
        {/* Where: full row, the whole tile focuses the input */}
        <div
          className={cn(TILE_CLASS, "col-span-2 cursor-text sm:col-span-3")}
          onClick={() => document.getElementById("hero-where")?.focus()}
        >
          <label htmlFor="hero-where" className={LABEL_CLASS}>
            <MapPin className="size-3.5" strokeWidth={1.75} aria-hidden />
            Where
          </label>
          <LocationSearchInput
            value={filters.location ?? ""}
            onChange={(value) => dispatch(setLocation(value))}
            onSelect={(value, coords) =>
              coords
                ? dispatch(
                    setLocationWithCoords({
                      location: value,
                      latitude: coords.lat,
                      longitude: coords.lng,
                    }),
                  )
                : dispatch(setLocation(value))
            }
            onClear={() => dispatch(setLocation(""))}
            placeholder="Search a city, area or landmark"
            inputId="hero-where"
            showSearchIcon={false}
            className="mt-1"
            inputClassName="h-6 rounded-none border-0 bg-transparent py-0 pl-0 pr-8 text-[15px] font-medium text-foreground shadow-none placeholder:font-normal placeholder:text-muted-foreground hover:border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            popoverClassName="w-(--radix-popover-trigger-width) min-w-72 max-w-[90vw]"
            popoverSideOffset={18}
          />
        </div>

        {/* When: the trigger's ::after covers the tile */}
        <div className={TILE_CLASS}>
          <p aria-hidden className={LABEL_CLASS}>
            <CalendarDays className="size-3.5" strokeWidth={1.75} aria-hidden />
            When
          </p>
          <DateRangePicker
            value={dateRange}
            onChange={handleDateRangeChange}
            variant="inline"
            placeholder="Add dates"
            className={cn(VALUE_SIZE_CLASS, COVER_CLASS)}
            popoverSideOffset={18}
          />
        </div>

        {/* Guests */}
        <div className={TILE_CLASS}>
          <p id="hero-guests-label" className={LABEL_CLASS}>
            <Users className="size-3.5" strokeWidth={1.75} aria-hidden />
            Guests
          </p>
          <GuestSelector
            value={filters.guests}
            onChange={(g) => dispatch(setGuests(g))}
            maxGuests={16}
            id="hero-guests"
            aria-labelledby="hero-guests-label hero-guests"
            className={cn(
              VALUE_CLASS,
              COVER_CLASS,
              "justify-start rounded-none border-0 bg-transparent p-0 shadow-none hover:bg-transparent hover:text-foreground",
            )}
            showUserIcon={false}
          />
        </div>

        <Button
          onClick={handleSearch}
          className="col-span-2 h-12 gap-2 rounded-[16px] bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-dark sm:col-span-1 sm:h-auto sm:px-7"
        >
          <Search className="size-4.5 shrink-0" strokeWidth={2} aria-hidden />
          Search
        </Button>
      </div>
    </div>
  );
}
