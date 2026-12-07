import { OverviewPanelHeading } from "@/components/dashboard/host/overview/components/overview-panel";
import type { IPayout, PayoutStatus } from "@/domain/interfaces";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/currency";
import { format, parseISO } from "date-fns";
import { describePayoutFailure } from "./payout-failure";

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

/**
 * Extra line under a row: why a failed payout bounced (the money is already
 * back in the balance), or the bank reference for a paid one.
 */
function PayoutRowNote({ payout, onCheckAccount }: { payout: IPayout; onCheckAccount?: () => void }) {
  if (payout.status === "failed") {
    const failure = describePayoutFailure(payout);
    return (
      <div className="mt-2 rounded-xl bg-red-50 px-3 py-2.5 text-[13px] leading-snug text-red-800">
        <p>
          {failure.message} The money is back in your balance.
        </p>
        {failure.accountProblem && onCheckAccount && (
          <button
            type="button"
            onClick={onCheckAccount}
            className="mt-1.5 rounded-md font-medium text-red-900 underline underline-offset-4 hover:text-red-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Check your accounts
          </button>
        )}
      </div>
    );
  }
  if (payout.status === "paid" && payout.transferUtr) {
    return (
      <p className="mt-1 truncate text-[13px] text-muted-foreground">
        Bank ref <span className="select-all font-medium text-foreground tabular-nums">{payout.transferUtr}</span>
      </p>
    );
  }
  return null;
}

function PayoutRow({ payout, onCheckAccount }: { payout: IPayout; onCheckAccount?: () => void }) {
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
    <li className="py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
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
      </div>
      <PayoutRowNote payout={payout} onCheckAccount={onCheckAccount} />
    </li>
  );
}

interface PayoutHistoryProps {
  payouts: IPayout[];
  /** Opens the Accounts tab; offered on payouts that failed because of the account. */
  onCheckAccount?: () => void;
}

/**
 * Past and scheduled payouts, newest first; scrolls inside its panel on large
 * screens. Failed payouts explain why and say the money was returned; paid
 * ones show the bank reference (UTR).
 */
export function PayoutHistory({ payouts, onCheckAccount }: PayoutHistoryProps) {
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
              <PayoutRow key={payout.id} payout={payout} onCheckAccount={onCheckAccount} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
