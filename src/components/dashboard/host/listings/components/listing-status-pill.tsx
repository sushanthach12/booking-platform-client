import { cn } from "@/lib/utils";
import { isDraft, isPaused } from "../hooks/use-listings";

export type ListingState = "live" | "paused" | "draft";

const STATE: Record<ListingState, { label: string; pill: string; dot: string }> = {
  live: {
    label: "Live",
    // Terracotta is the palette's red; text is darkened to keep 4.5:1 contrast.
    pill: "bg-[color-mix(in_oklab,var(--terracotta)_14%,white)] text-[color-mix(in_oklab,var(--terracotta)_62%,black)]",
    dot: "bg-terracotta",
  },
  paused: {
    label: "Paused",
    pill: "bg-background-muted text-muted-foreground",
    dot: "bg-muted-subtle",
  },
  draft: {
    label: "Draft",
    pill: "bg-warm-accent-subtle text-foreground",
    dot: "bg-warm-accent",
  },
};

/** Maps the API status to what hosts see: Live, Paused (`inactive`) or Draft. */
export function listingState(status?: string): ListingState {
  if (isDraft(status)) return "draft";
  if (isPaused(status)) return "paused";
  return "live";
}

/** Live / Paused / Draft pill. `onImage` lifts it off a photo with a shadow. */
export function ListingStatusPill({
  state,
  onImage = false,
  className,
}: {
  state: ListingState;
  onImage?: boolean;
  className?: string;
}) {
  const meta = STATE[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        meta.pill,
        onImage && "shadow-sm ring-1 ring-black/5",
        onImage && state === "paused" && "bg-card",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
      {meta.label}
    </span>
  );
}
