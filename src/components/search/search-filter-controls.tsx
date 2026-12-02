"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

/**
 * One filter group: a sentence-case Inter label (not the display face — the
 * global h-rule is overridden with `font-sans`) with an optional value on the
 * right, then its control.
 */
export function FilterSection({
  title,
  value,
  children,
}: {
  title: string;
  value?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="pt-7 first:pt-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-sans text-sm font-semibold tracking-normal text-foreground">
          {title}
        </h3>
        {value && (
          <span className="text-sm tabular-nums text-muted-foreground">{value}</span>
        )}
      </div>
      {children}
    </section>
  );
}

/** Toggle chip shared by property type and amenities (pill, 32px tall). */
export function FilterChip({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-foreground hover:border-foreground/25",
      )}
    >
      {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
      {children}
    </button>
  );
}

/**
 * Minimum-rating segmented control. Concentric corners: outer 14px =
 * segment 10px + 3px padding + 1px border. Labels: "Any", "3+", "3.5+", "4+", "4.5+".
 */
export function RatingSegmentedControl({
  steps,
  activeIndex,
  onSelect,
}: {
  steps: readonly string[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Minimum guest rating"
      className="grid grid-cols-5 gap-0.5 rounded-[14px] border border-border bg-foreground/[0.04] p-[3px]"
    >
      {steps.map((step, i) => {
        const active = activeIndex === i;
        return (
          <button
            key={step}
            type="button"
            aria-pressed={active}
            aria-label={i === 0 ? "Any rating" : `${step.replace("+", "")} and above`}
            onClick={() => onSelect(i)}
            className={cn(
              "flex h-8 items-center justify-center rounded-[10px] text-[13px] tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-background font-semibold text-foreground shadow-[0_1px_2px_rgba(42,59,46,0.12)]"
                : "font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            {step.replace(".0", "")}
          </button>
        );
      })}
    </div>
  );
}
