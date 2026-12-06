import { cn } from "@/lib/utils";
import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { OverviewPanelHeading } from "./overview-panel";

const ROWS = [
  { key: "live", label: "Live", hint: "Guests can find and book", dot: "bg-terracotta" },
  { key: "paused", label: "Paused", hint: "Hidden from search", dot: "bg-muted-subtle" },
  { key: "draft", label: "Not finished", hint: "Steps still to complete", dot: "bg-warm-accent" },
] as const;

/** How many listings are live, paused and unfinished, with a way into each. */
export function ListingsSnapshot({ counts }: { counts: Record<"live" | "paused" | "draft", number> }) {
  return (
    <section aria-labelledby="overview-listings">
      <OverviewPanelHeading
        id="overview-listings"
        title="Your listings"
        action={
          <Link
            href="/dashboard/host/listings"
            className="-mr-2.5 inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-background-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Manage
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <div className="rounded-[22px] border border-border bg-card px-5 py-2">
        <dl className="divide-y divide-border">
          {ROWS.map((row) => (
            <div key={row.key} className="flex items-center gap-3 py-3">
              <span className={cn("size-2 shrink-0 rounded-full", row.dot)} aria-hidden />
              <div className="min-w-0 flex-1">
                <dt className="text-[15px] text-foreground">{row.label}</dt>
                <p className="text-xs text-muted-foreground">{row.hint}</p>
              </div>
              <dd
                className={cn(
                  "font-display text-xl font-medium",
                  counts[row.key] ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {counts[row.key]}
              </dd>
            </div>
          ))}
        </dl>
        <Link
          href="/become-host"
          className="-mx-2 mb-1 mt-1 flex h-10 items-center gap-2 rounded-xl px-2 text-sm font-medium text-foreground transition-colors hover:bg-background-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="size-4" aria-hidden />
          Add a listing
        </Link>
      </div>
    </section>
  );
}
