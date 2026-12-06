"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays } from "lucide-react";
import { isOverviewPeriod, OVERVIEW_PERIODS, type OverviewPeriod } from "../utils/overview-period";

/** Period filter for the overview's figures and stays list. */
export function PeriodSelect({
  value,
  onChange,
}: {
  value: OverviewPeriod;
  onChange: (period: OverviewPeriod) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => isOverviewPeriod(v) && onChange(v)}>
      <SelectTrigger
        aria-label="Period"
        className="h-11 min-w-44 gap-2 rounded-xl border-border bg-card px-3.5 text-sm font-medium text-foreground shadow-none data-[size=default]:h-11"
      >
        <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end" sideOffset={6} className="min-w-(--radix-select-trigger-width) rounded-[14px] p-1">
        {OVERVIEW_PERIODS.map((p) => (
          <SelectItem key={p.value} value={p.value} className="h-9 rounded-[10px] px-2.5 text-sm">
            {p.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
