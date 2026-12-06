"use client";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { isReservationDates, RESERVATION_DATES, type ReservationDates } from "../utils/reservation-filters";

/** "When is the stay" filter; applies to every tab and its count. */
export function DatesSelect({
  value,
  onChange,
}: {
  value: ReservationDates;
  onChange: (dates: ReservationDates) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => isReservationDates(v) && onChange(v)}>
      <SelectTrigger
        aria-label="Stay dates"
        className="h-11 min-w-44 gap-2 rounded-xl border-border bg-card px-3.5 text-sm font-medium text-foreground shadow-none data-[size=default]:h-11"
      >
        <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="end"
        sideOffset={6}
        className="min-w-(--radix-select-trigger-width) rounded-[14px] p-1"
      >
        {RESERVATION_DATES.map((d) => (
          <SelectItem key={d.value} value={d.value} className="h-9 rounded-[10px] px-2.5 text-sm">
            {d.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** "21–40 of 54" with previous / next. Hidden when everything fits on one page. */
export function ReservationsPager({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">
        <span className="text-foreground">
          {first}–{last}
        </span>{" "}
        of {total}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="h-10 rounded-xl px-3.5"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" aria-hidden />
          Previous
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-xl px-3.5"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}

/** Placeholder rows shaped like `ReservationRow`. */
export function ReservationsSkeleton() {
  return (
    <ul
      role="status"
      aria-label="Loading reservations"
      className="divide-y divide-border overflow-hidden rounded-[22px] border border-border bg-card"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="flex items-center gap-4 px-4 py-4 sm:px-5">
          <Skeleton className="size-14 shrink-0 rounded-[14px]" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40 rounded-md" />
            <Skeleton className="h-3.5 w-56 max-w-full rounded-md" />
            <Skeleton className="h-3.5 w-48 max-w-full rounded-md" />
          </div>
          <Skeleton className="hidden h-4 w-20 rounded-md sm:block" />
          <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
        </li>
      ))}
    </ul>
  );
}
