import type { IPayoutSummary, IPayoutUpcoming } from "@/domain/interfaces";
import { formatCurrency } from "@/lib/utils/currency";
import { format, parseISO } from "date-fns";
import { CalendarCheck, CalendarDays, type LucideIcon, Landmark } from "lucide-react";

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  /** Headline figure; `null` shows `missing` in its place, quietly. */
  value: string | null;
  missing?: string;
  caption: string;
}

function StatTile({ icon: Icon, label, value, missing, caption }: StatTileProps) {
  return (
    <div className="flex min-w-0 flex-col rounded-[16px] bg-card p-4 sm:p-5">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
        {label}
      </span>
      {value != null ? (
        <span className="mt-3 truncate font-display text-[clamp(24px,2.4vw,32px)] font-medium leading-none tracking-[-0.02em] text-foreground tabular-nums">
          {value}
        </span>
      ) : (
        <span className="mt-3 flex min-h-[26px] items-end text-[15px] text-muted-foreground">{missing}</span>
      )}
      <span className="mt-2.5 text-[13px] leading-snug text-muted-foreground">{caption}</span>
    </div>
  );
}

/** Headline totals: paid out so far, the next scheduled payout, and this month's payouts. */
export function PayoutStats({
  summary,
  upcoming,
}: {
  summary: IPayoutSummary;
  upcoming: IPayoutUpcoming | null;
}) {
  const { currency } = summary;

  return (
    <section
      aria-label="Payout totals"
      className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-[22px] bg-background-muted p-1.5 sm:grid-cols-3"
    >
      <StatTile
        icon={Landmark}
        label="Paid out"
        value={formatCurrency(summary.totalPaidOut, currency)}
        caption={
          summary.paidOutSince
            ? `Since ${format(parseISO(summary.paidOutSince), "MMMM yyyy")}`
            : "All time"
        }
      />
      <StatTile
        icon={CalendarCheck}
        label="Next payout"
        value={upcoming ? formatCurrency(upcoming.amount, upcoming.currency) : null}
        missing="Nothing scheduled"
        caption={
          upcoming
            ? `Scheduled for ${format(parseISO(upcoming.scheduledDate), "d MMMM yyyy")}`
            : "Shows here once a payout is scheduled"
        }
      />
      <StatTile
        icon={CalendarDays}
        label="This month"
        value={formatCurrency(summary.thisMonth, currency)}
        caption={`Paid out in ${format(new Date(), "MMMM")}`}
      />
    </section>
  );
}
