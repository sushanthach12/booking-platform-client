import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  IndianRupee,
  type LucideIcon,
  Moon,
  Star,
} from "lucide-react";
import Link from "next/link";
import type { OverviewViewModel } from "../hooks/use-overview";
import { OVERVIEW_PERIODS, type OverviewPeriod } from "../utils/overview-period";

interface TileProps {
  href: string;
  icon: LucideIcon;
  label: string;
  /** Headline figure; `null` shows `missing` in its place, quietly. */
  value: React.ReactNode | null;
  missing?: string;
  caption?: React.ReactNode;
}

function Tile({ href, icon: Icon, label, value, missing, caption }: TileProps) {
  return (
    <Link
      href={href}
      className="group flex min-w-0 flex-col rounded-[16px] bg-card p-4 transition-shadow sm:p-5 hover:shadow-[0_1px_2px_rgba(31,46,34,0.06),0_8px_24px_-12px_rgba(31,46,34,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
        {label}
      </span>
      {value != null ? (
        <span className="mt-3 truncate font-display text-[clamp(24px,2.4vw,32px)] font-medium leading-none tracking-[-0.02em] text-foreground">
          {value}
        </span>
      ) : (
        <span className="mt-3 flex min-h-[26px] items-end text-[15px] text-muted-foreground">
          {missing}
        </span>
      )}
      {caption && <span className="mt-2.5 text-[13px] leading-snug text-muted-foreground">{caption}</span>}
    </Link>
  );
}

/** "↑ 12% vs last month"; plain words when there's nothing to compare against. */
function Change({ now, before, previous }: { now: number; before: number; previous: string }) {
  if (before === 0) return <>{now === 0 ? `None ${previous} either` : `None ${previous}`}</>;
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return <>Same as {previous}</>;
  const up = pct > 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1">
      <span className={cn("inline-flex items-center font-medium", up ? "text-primary" : "text-foreground")}>
        <Arrow className="size-3.5" aria-hidden />
        {Math.abs(pct)}%
      </span>
      <span className="whitespace-nowrap">
        <span className="sr-only">{up ? "up" : "down"} </span>vs {previous}
      </span>
    </span>
  );
}

/**
 * The four headline figures for the chosen period, as white tiles on one muted
 * band (band 22px = tile 16px + 6px padding). Each tile opens the page with
 * the detail behind it.
 */
export function KpiStrip({ view, period }: { view: OverviewViewModel; period: OverviewPeriod }) {
  const meta = OVERVIEW_PERIODS.find((p) => p.value === period);
  const prev = view.previous;
  const compare = (now: number, before: number) =>
    meta?.previous ? <Change now={now} before={before} previous={meta.previous} /> : undefined;

  return (
    <div className="grid grid-cols-2 gap-1.5 rounded-[22px] bg-background-muted p-1.5 xl:grid-cols-4">
      <Tile
        href="/dashboard/host/payouts"
        icon={IndianRupee}
        label="Earnings"
        value={formatCurrency(Math.round(view.current.earned), view.currency, 0)}
        caption={prev ? compare(view.current.earned, prev.earned) : "Confirmed and completed stays"}
      />
      <Tile
        href="/dashboard/host/calendar"
        icon={Moon}
        label="Nights booked"
        value={view.current.nights.toLocaleString("en-IN")}
        caption={prev ? compare(view.current.nights, prev.nights) : "Across all your listings"}
      />
      <Tile
        href="/dashboard/host/calendar"
        icon={CalendarRange}
        label="Occupancy"
        value={view.occupancy != null ? `${Math.round(view.occupancy * 100)}%` : null}
        missing={view.counts.live === 0 ? "No live listings" : "Pick a period to see it"}
        caption={
          view.occupancy != null
            ? `Of available nights, ${view.counts.live} live listing${view.counts.live === 1 ? "" : "s"}`
            : undefined
        }
      />
      <Tile
        href="/dashboard/host/reviews"
        icon={Star}
        label="Rating"
        value={
          view.rating.rating != null ? (
            <span className="inline-flex items-center gap-2">
              {view.rating.rating.toFixed(2)}
              <Star className="size-5 fill-warm-accent text-warm-accent" aria-hidden />
            </span>
          ) : null
        }
        missing="No reviews yet"
        caption={
          view.rating.reviews > 0
            ? `All time, ${view.rating.reviews} review${view.rating.reviews === 1 ? "" : "s"}`
            : "Shows after your first review"
        }
      />
    </div>
  );
}
