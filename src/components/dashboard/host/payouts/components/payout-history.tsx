import { OverviewPanelHeading } from "@/components/dashboard/host/overview/components/overview-panel";
import type { IPayout, PayoutStatus } from "@/domain/interfaces";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { format, parseISO } from "date-fns";

/**
 * Status pills, styled like the guest booking pills: tinted, no border.
 * Green only for money that has landed; amber and red for states that need a look.
 */
const STATUS: Record<PayoutStatus, { label: string; pill: string; dot: string }> = {
  upcoming: { label: "Scheduled", pill: "bg-background-muted text-foreground", dot: "bg-primary" },
  processing: { label: "On its way", pill: "bg-warm-accent-subtle text-foreground", dot: "bg-warm-accent" },
  pending: { label: "Pending", pill: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  paid: { label: "Paid", pill: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  failed: { label: "Failed", pill: "bg-red-50 text-red-700", dot: "bg-red-500" },
};

function PayoutRow({ payout }: { payout: IPayout }) {
  const status = STATUS[payout.status] ?? STATUS.pending;
  const date = format(parseISO(payout.paidAt ?? payout.scheduledDate), "d MMM yyyy");
  const details = [
    date,
    payout.bookingCount != null
      ? `${payout.bookingCount} booking${payout.bookingCount === 1 ? "" : "s"}`
      : null,
    payout.accountLast4 ? `•••• ${payout.accountLast4}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-foreground tabular-nums">
          {formatCurrency(payout.amount, payout.currency)}
        </p>
        <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{details}</p>
      </div>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
          status.pill,
        )}
      >
        <span className={cn("size-1.5 rounded-full", status.dot)} aria-hidden />
        {status.label}
      </span>
    </li>
  );
}

/** Past and scheduled payouts, newest first; scrolls inside its panel on large screens. */
export function PayoutHistory({ payouts }: { payouts: IPayout[] }) {
  return (
    <section aria-labelledby="payouts-history" className="flex min-w-0 flex-col">
      <OverviewPanelHeading id="payouts-history" title="History" />
      <div className="flex min-h-0 flex-1 flex-col rounded-[22px] border border-border bg-card p-5">
        {payouts.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-medium text-foreground">No payouts yet</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Every payout to your bank is listed here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border lg:max-h-78 lg:overflow-y-auto lg:pr-1">
            {payouts.map((payout) => (
              <PayoutRow key={payout.id} payout={payout} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
