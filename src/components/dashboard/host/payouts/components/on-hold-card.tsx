import type { IPayoutBalance } from "@/domain/interfaces";
import { formatCurrency } from "@/lib/utils/currency";
import { CalendarClock, Hourglass, type LucideIcon } from "lucide-react";

interface OnHoldRowProps {
  icon: LucideIcon;
  label: string;
  description: string;
  amount: string;
}

function OnHoldRow({ icon: Icon, label, description, amount }: OnHoldRowProps) {
  return (
    <li className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-muted text-foreground">
        <Icon className="size-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[15px] font-medium text-foreground">{label}</p>
          <p className="text-[15px] font-medium text-foreground tabular-nums">{amount}</p>
        </div>
        <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{description}</p>
      </div>
    </li>
  );
}

/**
 * Earnings on their way but not payable yet: upcoming (the stay hasn't
 * finished) and clearing (the stay is done, waiting out the hold period).
 */
export function OnHoldCard({ balance }: { balance: IPayoutBalance }) {
  const { onHold, currency } = balance;
  const total = onHold.upcoming + onHold.clearing;

  return (
    <div className="flex min-w-0 flex-col rounded-[16px] bg-card p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-muted-foreground">On hold</p>
        <p className="font-display text-2xl font-medium leading-none tracking-[-0.02em] text-foreground tabular-nums">
          {formatCurrency(total, currency)}
        </p>
      </div>

      <ul className="mt-5 space-y-4">
        <OnHoldRow
          icon={CalendarClock}
          label="Upcoming"
          description="Confirmed bookings where the stay hasn't finished."
          amount={formatCurrency(onHold.upcoming, currency)}
        />
        <OnHoldRow
          icon={Hourglass}
          label="Clearing"
          description="Finished stays, payable once the hold period ends."
          amount={formatCurrency(onHold.clearing, currency)}
        />
      </ul>
    </div>
  );
}
