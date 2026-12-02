"use client";

import { DateRangePicker } from "@/components/shared/date-range-picker";
import { GuestSelector } from "@/components/shared/guest-selector";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useEffect } from "react";
import type { DateRange } from "react-day-picker";
import type { GuestCount } from "./hooks/use-search-filters";
import { FilterSection } from "./search-filter-controls";

interface MobileFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Left drawer for filters below `lg`. Closes on Escape and backdrop click,
 * locks page scroll while open, and is announced as a modal dialog.
 */
export function MobileFilterDrawer({ open, onClose, children }: MobileFilterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="absolute inset-0 bg-foreground/40"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-filters-title"
        className="absolute inset-y-0 left-0 flex w-88 max-w-[92vw] flex-col bg-background shadow-2xl"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-6">
          <h2 id="mobile-filters-title" className="font-sans text-base font-semibold text-foreground">
            Filters
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            autoFocus
            className="size-10 rounded-xl text-muted-foreground hover:bg-muted"
            aria-label="Close filters"
          >
            <X className="size-4" aria-hidden />
          </Button>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

/**
 * Dates + guests at the top of the mobile drawer: phones have no room for
 * them in the toolbar, so they live alongside the filters.
 */
export function DrawerWhenWho({
  dateRange,
  onDateRangeChange,
  guests,
  onGuestsChange,
}: {
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
  guests: GuestCount;
  onGuestsChange: (guests: GuestCount) => void;
}) {
  return (
    <>
      <FilterSection title="Dates">
        <DateRangePicker
          value={dateRange}
          onChange={onDateRangeChange}
          placeholder="Add dates"
          variant="chip"
          className="w-full justify-start"
        />
      </FilterSection>
      <FilterSection title="Guests">
        <GuestSelector
          value={guests}
          onChange={onGuestsChange}
          maxGuests={16}
          className="h-10 rounded-xl border-border text-sm font-medium"
        />
      </FilterSection>
    </>
  );
}
