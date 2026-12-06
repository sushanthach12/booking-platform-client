import type { HostBookingSummary } from "@/domain/entities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { monthlyPerformance } from "../../utils/listing-stats";

interface PerformanceTabProps {
  bookings: HostBookingSummary[];
  rating?: number;
  reviewCount: number;
  currency: string;
}

const MONTHS = 6;

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-[22px] bg-background-muted p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.01em] text-foreground">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

/** Earnings and nights booked over the last six months, from confirmed and completed stays. */
export function PerformanceTab({ bookings, rating, reviewCount, currency }: PerformanceTabProps) {
  const points = monthlyPerformance(bookings, MONTHS);
  const earned = points.reduce((s, p) => s + p.earned, 0);
  const nights = points.reduce((s, p) => s + p.nights, 0);
  const max = Math.max(...points.map((p) => p.earned));
  const money = (n: number) => formatCurrency(n, currency);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Kpi label="Earned" value={money(earned)} note={`Last ${MONTHS} months, by check-in`} />
        <Kpi
          label="Nights booked"
          value={String(nights)}
          note={`Last ${MONTHS} months`}
        />
        <Kpi
          label="Rating"
          value={rating != null && reviewCount > 0 ? rating.toFixed(1) : "None yet"}
          note={reviewCount > 0 ? `From ${reviewCount} review${reviewCount === 1 ? "" : "s"}` : "Shows after the first review"}
        />
      </div>

      <section className="rounded-[22px] border border-border bg-card p-6">
        <h2 className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">
          Earnings by month
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Confirmed and completed stays, counted in the month guests check in.
        </p>

        {max === 0 ? (
          <p className="mt-8 rounded-[16px] bg-background-muted px-4 py-10 text-center text-sm text-muted-foreground">
            No earnings in the last {MONTHS} months yet.
          </p>
        ) : (
          <>
            <div className="mt-8 flex h-56 items-end gap-3 border-b border-border sm:gap-6" aria-hidden>
              {points.map((p) => (
                <div key={p.fullLabel} className="group relative flex h-full flex-1 items-end justify-center">
                  <div
                    className={cn(
                      "w-full max-w-14 rounded-t-[4px] transition-colors",
                      p.current ? "bg-primary" : "bg-primary/45 group-hover:bg-primary/70",
                      p.earned === 0 && "bg-transparent",
                    )}
                    style={{ height: `${Math.max(p.earned > 0 ? 2 : 0, (p.earned / max) * 100)}%` }}
                  />
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-surface-inverse px-2.5 py-1.5 text-xs text-surface-inverse-foreground opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                    <p className="font-semibold tabular-nums">{money(p.earned)}</p>
                    <p className="opacity-75">
                      {p.fullLabel} · {p.nights} night{p.nights === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-3 sm:gap-6" aria-hidden>
              {points.map((p) => (
                <p
                  key={p.fullLabel}
                  className={cn(
                    "flex-1 text-center text-xs",
                    p.current ? "font-semibold text-foreground" : "text-muted-foreground",
                  )}
                >
                  {p.label}
                </p>
              ))}
            </div>

            <table className="sr-only">
              <caption>Earnings by month, last {MONTHS} months</caption>
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Earned</th>
                  <th scope="col">Nights</th>
                </tr>
              </thead>
              <tbody>
                {points.map((p) => (
                  <tr key={p.fullLabel}>
                    <th scope="row">{p.fullLabel}</th>
                    <td>{money(p.earned)}</td>
                    <td>{p.nights}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  );
}
