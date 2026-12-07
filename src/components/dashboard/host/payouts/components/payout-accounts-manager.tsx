"use client";

import { GUEST_PRIMARY_BUTTON_CLASS } from "@/components/dashboard/guest/guest-page-parts";
import { OverviewPanelHeading } from "@/components/dashboard/host/overview/components/overview-panel";
import { Button } from "@/components/ui/button";
import type { IPayoutAccount } from "@/domain/interfaces";
import { Plus } from "lucide-react";
import { useState } from "react";
import { AccountRow } from "./account-row";
import { PayoutHowItWorks } from "./payout-how-it-works";
import { RemoveAccountDialog } from "./remove-account-dialog";

interface PayoutAccountsManagerProps {
  accounts: IPayoutAccount[];
  /** Id of the account currently being changed; its row shows a spinner. */
  mutatingAccountId: string | null;
  onAddAccount: () => void;
  onSetPrimary: (accountId: string) => void;
  onRemove: (accountId: string) => void;
  /** Promote `newPrimaryId`, then remove `oldPrimaryId`. */
  onReplacePrimaryAndRemove: (newPrimaryId: string, oldPrimaryId: string) => void;
}

/**
 * Accounts tab: every linked bank account (primary first), with options to
 * pick the primary one, remove one (after confirming), or add another. On
 * large screens a short "How payouts work" panel sits beside the list, its
 * top aligned with the list rather than the heading.
 */
export function PayoutAccountsManager({
  accounts,
  mutatingAccountId,
  onAddAccount,
  onSetPrimary,
  onRemove,
  onReplacePrimaryAndRemove,
}: PayoutAccountsManagerProps) {
  const [pendingRemoval, setPendingRemoval] = useState<IPayoutAccount | null>(null);
  const sorted = [...accounts].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-y-0">
      <section aria-labelledby="payouts-accounts" className="min-w-0">
        <OverviewPanelHeading
          id="payouts-accounts"
          title="Bank accounts"
          meta={`${accounts.length} linked`}
          action={
            <Button onClick={onAddAccount} className={GUEST_PRIMARY_BUTTON_CLASS}>
              <Plus className="size-4" aria-hidden />
              <span className="max-sm:sr-only">Add account</span>
            </Button>
          }
        />

        <ul className="divide-y divide-border rounded-[22px] border border-border bg-card px-5 py-1 sm:px-6">
          {sorted.map((account) => (
            <AccountRow
              key={account.id}
              account={account}
              busy={mutatingAccountId === account.id}
              onSetPrimary={() => onSetPrimary(account.id)}
              onRemove={() => setPendingRemoval(account)}
            />
          ))}
        </ul>
      </section>

      {/* Offset by the heading row (h-11 button + mb-4) so the panel lines up with the list. */}
      <div className="lg:pt-15">
        <PayoutHowItWorks />
      </div>

      <RemoveAccountDialog
        account={pendingRemoval}
        accounts={accounts}
        onOpenChange={(open) => !open && setPendingRemoval(null)}
        onConfirm={() => {
          if (pendingRemoval) onRemove(pendingRemoval.id);
          setPendingRemoval(null);
        }}
        onReplaceAndRemove={(newPrimaryId) => {
          if (pendingRemoval) onReplacePrimaryAndRemove(newPrimaryId, pendingRemoval.id);
          setPendingRemoval(null);
        }}
        onAddAccount={() => {
          setPendingRemoval(null);
          onAddAccount();
        }}
      />
    </div>
  );
}
