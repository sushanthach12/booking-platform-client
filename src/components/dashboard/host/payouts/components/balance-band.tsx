import type { IPayoutAccount, IPayoutBalance } from "@/domain/interfaces";
import { OnHoldCard } from "./on-hold-card";
import { PayableBalanceCard } from "./payable-balance-card";

interface BalanceBandProps {
  balance: IPayoutBalance;
  accounts: IPayoutAccount[];
  requesting: boolean;
  onRequestPayout: () => void;
}

/**
 * Where the host's money stands: payable now (with the Pay out action) beside
 * what's still on hold. Two white tiles on one muted band, matching the
 * overview's KPI strip (band 22px = tile 16px + 6px padding).
 */
export function BalanceBand({ balance, accounts, requesting, onRequestPayout }: BalanceBandProps) {
  return (
    <section
      aria-label="Balance"
      className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-[22px] bg-background-muted p-1.5 lg:grid-cols-2"
    >
      <PayableBalanceCard
        balance={balance}
        accounts={accounts}
        requesting={requesting}
        onRequestPayout={onRequestPayout}
      />
      <OnHoldCard balance={balance} />
    </section>
  );
}
