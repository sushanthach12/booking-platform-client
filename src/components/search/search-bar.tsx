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
 * Compact Where | When | Guests bar for the search header: one white 48px
 * pill on the tinted canvas. Segments share a grid (Where gets the room) and
 * the same 20px inset and 8px icon gap. Results update live, so no submit.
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
        "grid h-12 w-full grid-cols-[minmax(0,1.6fr)_auto_minmax(0,1fr)_auto_auto] items-center rounded-full border border-border bg-background shadow-[0_1px_2px_rgba(42,59,46,0.06),0_6px_20px_-12px_rgba(42,59,46,0.18)] transition-shadow focus-within:shadow-[0_2px_4px_rgba(42,59,46,0.08),0_12px_28px_-12px_rgba(42,59,46,0.28)]",
        className,
      )}
    >
      <LocationSearchInput
        value={location}
        onChange={onLocationChange}
        onSelect={onLocationSelect}
        onClear={onLocationClear}
        placeholder="Where are you going?"
        className="min-w-0 pl-1.5"
        inputClassName="h-12 rounded-full border-0 bg-transparent text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
        popoverClassName="w-96 max-w-[90vw]"
        popoverSideOffset={10}
      />

      <span className="h-6 w-px bg-border" aria-hidden />

      <div className="flex min-w-0 items-center gap-2 px-5">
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

      <span className="h-6 w-px bg-border" aria-hidden />

      <div className="flex items-center gap-2 pr-2 pl-5">
        <Users className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <GuestSelector
          value={guests}
          onChange={onGuestsChange}
          maxGuests={16}
          showUserIcon={false}
          className="h-9 w-auto justify-start rounded-full border-0 bg-transparent px-0 pr-3 text-sm font-medium text-foreground shadow-none hover:bg-transparent hover:text-foreground/80"
        />
      </div>
    </div>
  );
}
