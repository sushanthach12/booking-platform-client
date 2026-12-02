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
import { useRouter } from "next/navigation";
import type { DateRange } from "react-day-picker";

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

  // Concentric corners: bar radius (21) = button radius (12) + padding (8) + border (1).
  return (
    <div className="bg-card rounded-[21px] border border-border shadow-[0_12px_32px_-12px_rgba(42,59,46,0.18)] overflow-hidden">
      {/* Mobile: stacked rows / Desktop: single row */}
      <div className="flex flex-col lg:flex-row lg:items-stretch">
        {/* Where */}
        <div className="flex-[1.4] min-w-0 px-5 py-4 border-b border-border/60 lg:border-b-0 lg:border-r">
          <label htmlFor="hero-where" className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden />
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
            placeholder="City or area"
            inputId="hero-where"
            showSearchIcon={false}
            inputClassName="h-auto py-0 pl-0 pr-7 border-0 shadow-none ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base font-semibold text-foreground placeholder:font-normal placeholder:text-muted-foreground bg-transparent"
            popoverClassName="w-80 max-w-[90vw]"
            popoverSideOffset={24}
          />
        </div>

        {/* When — single date-range cell */}
        <div className="flex-1 min-w-0 px-5 py-4 border-b border-border/60 lg:border-b-0 lg:border-r">
          <p aria-hidden className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden />
            When
          </p>
          <DateRangePicker
            value={dateRange}
            onChange={handleDateRangeChange}
            variant="inline"
            placeholder="Add dates"
            popoverSideOffset={24}
          />
        </div>

        {/* Guests + Search button — side by side on mobile */}
        <div className="flex lg:contents">
          <div className="flex-1 min-w-0 px-5 py-4 border-r border-border/60 lg:border-r">
            <p id="hero-guests-label" className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
              <Users className="size-3.5" aria-hidden />
              Guests
            </p>
            <GuestSelector
              value={filters.guests}
              onChange={(g) => dispatch(setGuests(g))}
              maxGuests={16}
              id="hero-guests"
              aria-labelledby="hero-guests-label hero-guests"
              className="border-0 shadow-none p-0 h-auto text-base font-semibold text-foreground hover:bg-transparent justify-start w-full"
              showUserIcon={false}
            />
          </div>
          <div className="p-2 flex items-stretch">
            <Button
              onClick={handleSearch}
              className="bg-primary hover:bg-primary-dark text-primary-foreground font-semibold px-6 gap-2 rounded-[12px] transition-colors duration-150 h-full text-base w-full lg:w-auto"
            >
              <Search className="size-5 shrink-0" />
              <span>Search</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
