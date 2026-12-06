"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

interface TimePickerProps {
  id: string;
  /** 24-hour "HH:mm", e.g. "15:00". */
  value: string;
  onChange: (value: string) => void;
  className?: string;
  /** Minutes between options. Default 30. */
  step?: 15 | 30 | 60;
}

const pad = (n: number) => n.toString().padStart(2, "0");

/** "15:00" → "3:00 PM"; "00:00" → "12:00 AM (midnight)"; "12:00" → "12:00 PM (noon)". */
export function formatTime12h(value: string): string {
  const [h, m] = value.split(":").map(Number);
  const suffix = h < 12 ? "AM" : "PM";
  const label = `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${suffix}`;
  if (h === 0 && m === 0) return `${label} (midnight)`;
  if (h === 12 && m === 0) return `${label} (noon)`;
  return label;
}

function buildSlots(step: number): string[] {
  const slots: string[] = [];
  for (let mins = 0; mins < 24 * 60; mins += step) {
    slots.push(`${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`);
  }
  return slots;
}

/**
 * Time-of-day select in fixed slots (default every 30 min), shown in 12-hour
 * format. Replaces the native time input, which renders differently in every
 * browser and is awkward to scroll on touch.
 */
export function TimePicker({
  id,
  value,
  onChange,
  className,
  step = 30,
}: TimePickerProps) {
  const slots = buildSlots(step);
  // A saved off-grid value (e.g. "15:15") still shows and stays selectable.
  if (value && !slots.includes(value)) slots.push(value);
  slots.sort();

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        id={id}
        className={cn(
          "w-full gap-2.5 data-[size=default]:h-12 *:data-[slot=select-value]:flex-1",
          className,
        )}
      >
        <Clock className="size-4 text-muted-foreground" aria-hidden />
        <SelectValue placeholder="Choose a time" />
      </SelectTrigger>
      <SelectContent
        className="max-h-72 w-(--radix-select-trigger-width) rounded-xl"
        position="popper"
      >
        {slots.map((slot) => (
          <SelectItem key={slot} value={slot} className="tabular-nums">
            {formatTime12h(slot)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
