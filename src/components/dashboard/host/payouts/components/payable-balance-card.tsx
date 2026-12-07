"use client";

import { GUEST_PRIMARY_BUTTON_CLASS } from "@/components/dashboard/guest/guest-page-parts";
import { Modal } from "@/components/shared/modal";
import { Button } from "@/components/ui/button";
import type { IPayoutAccount, IPayoutBalance } from "@/domain/interfaces";
import { formatCurrency } from "@/lib/utils/currency";
import { Loader2, Wallet } from "lucide-react";
import { useState } from "react";

interface PayableBalanceCardProps {
  balance: IPayoutBalance;
  accounts: IPayoutAccount[];
  requesting: boolean;
  onRequestPayout: () => void;
}

/**
 * What the host can take out now, with the Pay out action. The action needs a
 * verified account and a balance at or above the minimum payout; when it's
 * unavailable, the tile says why in place of the caption.
 */
export function PayableBalanceCard({
  balance,
  accounts,
  requesting,
  onRequestPayout,
}: PayableBalanceCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { payableNow, minPayoutThreshold, currency } = balance;

  const verified = accounts.filter((a) => a.beneficiaryStatus === "verified");
  const destination = verified.find((a) => a.isPrimary) ?? verified[0];
  const belowThreshold = payableNow <= 0 || payableNow < minPayoutThreshold;

  let note: string;
  if (!destination) {
    note =
      accounts.length === 0
        ? "Add a bank account to pay out."
        : // Defensive: the API stores only verified accounts, so this is legacy rows only.
          "None of your accounts can receive payouts. Add a bank account to pay out.";
  } else if (payableNow <= 0) {
    note = "Nothing to pay out yet. Earnings land here after your guests check in.";
  } else if (belowThreshold) {
    note = `You can pay out once this reaches ${formatCurrency(minPayoutThreshold, currency)}.`;
  } else {
    note = `Goes to ${destination.bankName} •••• ${destination.last4}.`;
  }
  const canPayout = Boolean(destination) && !belowThreshold && !requesting;

  const confirmPayout = () => {
    setConfirmOpen(false);
    onRequestPayout();
  };

  return (
    <div className="flex min-w-0 flex-col justify-between gap-6 rounded-[16px] bg-card p-5 sm:p-6">
      <div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Wallet className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          Payable now
        </p>
        <p className="mt-3 font-display text-[clamp(32px,3.4vw,44px)] font-medium leading-none tracking-[-0.025em] text-foreground tabular-nums">
          {formatCurrency(payableNow, currency)}
        </p>
        <p className="mt-3 text-[13px] leading-snug text-muted-foreground">{note}</p>
      </div>

      <Button
        disabled={!canPayout}
        onClick={() => setConfirmOpen(true)}
        className={`${GUEST_PRIMARY_BUTTON_CLASS} w-full sm:w-fit`}
      >
        {requesting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {requesting ? "Requesting payout…" : "Pay out"}
      </Button>

      <Modal open={confirmOpen} onOpenChange={setConfirmOpen} className="max-w-md">
        <Modal.Header>Pay out {formatCurrency(payableNow, currency)}?</Modal.Header>
        <Modal.Body className="pt-0 pb-0">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            We&apos;ll send it to{" "}
            <span className="font-medium text-foreground">
              {destination ? `${destination.bankName} •••• ${destination.last4}` : "your verified account"}
            </span>
            . Once it&apos;s sent, it can&apos;t be cancelled.
          </p>
        </Modal.Body>
        <Modal.Footer className="flex-col-reverse gap-2 border-t-0 pt-6 pb-6 sm:flex-row">
          <Button
            variant="outline"
            className="h-11 w-full rounded-xl px-5 sm:w-auto"
            onClick={() => setConfirmOpen(false)}
          >
            Cancel
          </Button>
          <Button className={`${GUEST_PRIMARY_BUTTON_CLASS} w-full sm:w-auto`} onClick={confirmPayout}>
            Pay out
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
