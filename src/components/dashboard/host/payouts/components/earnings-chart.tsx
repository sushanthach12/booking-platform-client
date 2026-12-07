import { OverviewPanelHeading } from "@/components/dashboard/host/overview/components/overview-panel";
import type { IPayoutEarnings } from "@/domain/interfaces";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

/** Rounds an amount up to a "nice" axis ceiling, split into four steps. */
function buildScale(max: number): { ceiling: number; ticks: number[] } {
  if (max <= 0) return { ceiling: 1000, ticks: [0, 250, 500, 750, 1000] };
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const ceiling = Math.ceil(max / step) * step;
  return { ceiling, ticks: Array.from({ length: 5 }, (_, i) => (ceiling / 4) * i) };
}

/** Short Indian-style amount for axis and bar labels: ₹950, ₹7.1K, ₹1.5L. */
function compactAmount(value: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** "↑ 22% vs last year" with the direction spelled out for screen readers. */
function YearChange({ pct }: { pct: number }) {
  const up = pct >= 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
      <span className={cn("inline-flex items-center font-medium", up ? "text-primary" : "text-foreground")}>
        <Arrow className="size-3.5" aria-hidden />
        <span className="sr-only">{up ? "up" : "down"} </span>
        {Math.abs(pct)}%
      </span>
      vs this month last year
    </span>
  );
}

/**
 * Monthly earnings as a lightweight CSS bar chart, to avoid a charting
 * dependency for one read-only visual. The best month is filled in forest
 * green and labelled; the rest sit in the soft sand tint.
 */
export function EarningsChart({ earnings }: { earnings: IPayoutEarnings }) {
  const { points, yoyChange, currency } = earnings;
  const max = points.reduce((m, p) => Math.max(m, p.amount), 0);
  const { ceiling, ticks } = buildScale(max);
  const peakIndex = points.reduce((peak, p, i) => (p.amount > points[peak].amount ? i : peak), 0);
  const summary = points.map((p) => `${p.month}: ${compactAmount(p.amount, currency)}`).join(", ");

  return (
    <section aria-labelledby="payouts-earnings" className="min-w-0">
      <OverviewPanelHeading
        id="payouts-earnings"
        title="Earnings"
        meta={points.length > 0 ? `Last ${points.length} months` : undefined}
        action={yoyChange != null ? <YearChange pct={yoyChange} /> : undefined}
      />
      <div className="rounded-[22px] border border-border bg-card p-5 sm:p-6">
        {max === 0 ? (
          <div className="py-14 text-center">
            <p className="font-medium text-foreground">No earnings yet</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Each month&apos;s earnings show here once guests start staying.
            </p>
          </div>
        ) : (
          <div className="flex gap-3" role="img" aria-label={`Earnings by month. ${summary}`}>
            <div
              className="flex h-64 w-12 shrink-0 flex-col-reverse justify-between pb-7 text-right text-xs text-muted-foreground tabular-nums"
              aria-hidden
            >
              {ticks.map((tick) => (
                <span key={tick} className="leading-none">
                  {compactAmount(tick, currency)}
                </span>
              ))}
            </div>

            <div className="relative flex h-64 flex-1 items-end justify-between gap-2 sm:gap-4" aria-hidden>
              <div className="pointer-events-none absolute inset-x-0 bottom-7 top-0 flex flex-col justify-between">
                {ticks.map((tick) => (
                  <div key={tick} className="h-px w-full bg-border" />
                ))}
              </div>

              {points.map((point, i) => {
                const heightPct = (point.amount / ceiling) * 100;
                const isPeak = i === peakIndex;
                return (
                  <div key={point.month} className="relative flex h-full flex-1 flex-col items-center justify-end">
                    {isPeak && (
                      <span className="mb-1.5 text-[13px] font-medium text-foreground tabular-nums">
                        {compactAmount(point.amount, currency)}
                      </span>
                    )}
                    <div
                      className={cn("w-full max-w-12 rounded-t-[8px]", isPeak ? "bg-primary" : "bg-primary-subtle")}
                      style={{ height: `calc(${heightPct}% - 1.75rem)` }}
                    />
                    <span className="mt-2 h-5 text-xs text-muted-foreground">{point.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
