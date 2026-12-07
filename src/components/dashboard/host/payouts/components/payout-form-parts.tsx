"use client";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

/** Matches the 44px rounded controls used across the dashboard. */
export const INPUT_CLASS = "h-11 rounded-xl px-3.5 text-[15px] placeholder:text-muted-subtle";

/** Label, control and a hint or error underneath, linked for screen readers. */
export function Field({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string | null;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const note = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      {children}
      {note && (
        <p
          id={`${id}-note`}
          className={cn("text-[13px] leading-snug", error ? "text-destructive" : "text-muted-foreground")}
        >
          {note}
        </p>
      )}
    </div>
  );
}

export function SecurityNote() {
  return (
    <p className="flex items-start gap-2 text-[13px] leading-relaxed text-muted-foreground">
      <Lock className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
      Your account number is encrypted. We only ever show its last four digits.
    </p>
  );
}
