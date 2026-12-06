"use client";

import { differenceInDays, format, startOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";

import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

interface DatePickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: DateRange | undefined;
  onValueChange: (range: DateRange | undefined) => void;
  onSave: () => void;
}

function rangeSummary(value: DateRange | undefined): string {
  if (!value?.from) return "Choose your check-in date";
  if (!value.to) return `${format(value.from, "d MMM")} – choose checkout`;
  const nights = differenceInDays(value.to, value.from);
  return `${format(value.from, "d MMM")} – ${format(value.to, "d MMM yyyy")} · ${nights} night${nights !== 1 ? "s" : ""}`;
}

/** Change the stay's dates from checkout. Saves only a complete range. */
export function DatePickerModal({
  open,
  onOpenChange,
  value,
  onValueChange,
  onSave,
}: DatePickerModalProps) {
  const today = startOfDay(new Date());
  const canSave =
    value?.from != null && value?.to != null && value.to > value.from;

  return (
    <Modal open={open} onOpenChange={onOpenChange} className="max-w-[720px]">
      <Modal.Header className="pb-1">Change dates</Modal.Header>
      <Modal.Body>
        <p className="text-[15px] text-muted-foreground" aria-live="polite">
          {rangeSummary(value)}
        </p>
        <div className="mt-6">
          <Calendar
            mode="range"
            defaultMonth={value?.from}
            selected={value}
            onSelect={onValueChange}
            numberOfMonths={2}
            disabled={(d) => d < today}
            showOutsideDays={false}
            className="w-full p-0 [--cell-size:2.5rem] sm:[--cell-size:2.75rem] [&_[data-day]]:text-[15px] [&_[data-day]]:font-normal"
            classNames={{
              root: "w-full",
              // Phones show one month; the arrows still step through every month.
              months: "relative flex gap-10 max-md:[&>*:last-child]:hidden",
              month: "flex w-full flex-col gap-3",
              caption_label: "select-none font-display text-base font-medium",
              month_caption:
                "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size) font-display text-base font-medium",
              weekday:
                "flex-1 select-none text-[13px] font-normal text-muted-foreground",
              week: "mt-1 flex w-full",
              // Today is marked by weight, not a fill, so it never reads as part of the stay.
              today:
                "rounded-md [&_[data-day]]:font-semibold [&_[data-day]]:text-foreground",
            }}
          />
        </div>
      </Modal.Body>
      <Modal.Footer className="justify-between">
        <button
          type="button"
          onClick={() => onValueChange(undefined)}
          disabled={!value?.from}
          className="text-[15px] font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          Clear dates
        </button>
        <Button
          className="h-11 rounded-[14px] px-6 text-[15px] font-medium"
          disabled={!canSave}
          onClick={onSave}
        >
          Save dates
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
