"use client";

import { LocationSearchInput } from "@/components/search/location-search-input";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { GuestSelector } from "@/components/shared/guest-selector";
import { cn } from "@/lib/utils";
import { CalendarDays, Users } from "lucide-react";
import type { DateRange } from "react-day-picker";
import type { GuestCount } from "./hooks/use-search-filters";

interface SearchBarProps {
  location: string;
  onLocationChange: (value: string) => void;
  onLocationSelect: (value: string, coords?: { lat: number; lng: number }) => void;
  onLocationClear: () => void;
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
  guests: GuestCount;
  onGuestsChange: (guests: GuestCount) => void;
  className?: string;
}

/**
 * Compact Where | When | Guests bar for the search header. One bordered
 * 44px pill with borderless segments; results update live, so there is no
 * submit button.
 */
export function SearchBar({
  location,
  onLocationChange,
  onLocationSelect,
  onLocationClear,
  dateRange,
  onDateRangeChange,
  guests,
  onGuestsChange,
  className,
}: SearchBarProps) {
  return (
    <div
      className={cn(
        "flex h-11 w-full items-center rounded-full border border-border bg-background shadow-[0_1px_2px_rgba(42,59,46,0.06)] transition-shadow focus-within:shadow-[0_4px_16px_-6px_rgba(42,59,46,0.25)]",
        className,
      )}
    >
      <LocationSearchInput
        value={location}
        onChange={onLocationChange}
        onSelect={onLocationSelect}
        onClear={onLocationClear}
        placeholder="Where are you going?"
        className="min-w-0 flex-[1.4]"
        inputClassName="h-11 rounded-full border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
        popoverClassName="w-96 max-w-[90vw]"
        popoverSideOffset={10}
      />

      <span className="h-5 w-px shrink-0 bg-border" aria-hidden />

      <div className="flex min-w-0 flex-1 items-center gap-2 px-4">
        <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <DateRangePicker
          value={dateRange}
          onChange={onDateRangeChange}
          variant="inline"
          placeholder="Add dates"
          popoverSideOffset={14}
          className="text-sm font-medium"
        />
      </div>

      <span className="h-5 w-px shrink-0 bg-border" aria-hidden />

      <div className="flex shrink-0 items-center gap-2 pr-2 pl-4">
        <Users className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <GuestSelector
          value={guests}
          onChange={onGuestsChange}
          maxGuests={16}
          showUserIcon={false}
          className="h-9 w-auto justify-start rounded-full border-0 bg-transparent px-2 text-sm font-medium text-foreground shadow-none hover:bg-muted"
        />
      </div>
    </div>
  );
}
