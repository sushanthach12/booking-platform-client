"use client";

import {
  GUEST_PAGE_CLASS,
  GuestEmptyState,
  GuestPageHeader,
  LINE_TAB_TRIGGER_CLASS,
  TabCount,
} from "@/components/dashboard/guest/guest-page-parts";
import { SidebarToggle } from "@/components/dashboard/sidebar-toggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CloudOff } from "lucide-react";
import { useState } from "react";
import { AddPayoutMethodModal } from "./components/add-payout-method-modal";
import { BalanceBand } from "./components/balance-band";
import { EarningsChart } from "./components/earnings-chart";
import { PayoutAccountEmpty } from "./components/payout-account-empty";
import { PayoutAccountsManager } from "./components/payout-accounts-manager";
import { PayoutHistory } from "./components/payout-history";
import { PayoutStats } from "./components/payout-stats";
import { PayoutsSkeleton } from "./components/payouts-skeleton";
import { usePayouts } from "./hooks/use-payouts";

/**
 * Host payouts, split into two tabs:
 * - **Overview**: what can be paid out now and the Pay out action, earnings on
 *   hold, headline totals, the earnings chart and payout history. With no
 *   account linked, a prompt to add one leads the page.
 * - **Accounts**: linked bank accounts (switch primary, remove, add).
 *
 * Data and account mutations are owned by {@link usePayouts}.
 */
export function PayoutsView() {
  const {
    accounts,
    summary,
    upcoming,
    earnings,
    balance,
    payouts,
    loading,
    error,
    requesting,
    mutatingAccountId,
    reload,
    requestPayout,
    setPrimaryAccount,
    removeAccount,
    replacePrimaryAndRemove,
  } = usePayouts();
  const [addOpen, setAddOpen] = useState(false);
  const [tab, setTab] = useState("overview");

  const hasAccounts = accounts.length > 0;
  const primary = accounts.find((a) => a.isPrimary);
  const summaryLine = primary
    ? `Payouts go to ${primary.bankName} •••• ${primary.last4}`
    : "Earnings are released after your guest checks in, then paid to your bank in INR.";
  const openAdd = () => setAddOpen(true);

  let body: React.ReactNode;
  if (loading) {
    body = <PayoutsSkeleton />;
  } else if (error) {
    body = (
      <GuestEmptyState
        icon={CloudOff}
        title="We couldn't load your payouts"
        description="The connection may have dropped. Your earnings and bank details are safe."
        action={
          <Button variant="outline" className="h-11 rounded-xl px-5" onClick={reload}>
            Try again
          </Button>
        }
      />
    );
  } else {
    body = (
      <Tabs value={tab} onValueChange={setTab}>
        <div className="border-b border-border">
          <TabsList variant="line" className="h-auto gap-6 p-0">
            <TabsTrigger value="overview" className={LINE_TAB_TRIGGER_CLASS}>
              Overview
            </TabsTrigger>
            <TabsTrigger value="accounts" className={LINE_TAB_TRIGGER_CLASS}>
              Accounts
              {hasAccounts && <TabCount value={accounts.length} />}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="mt-8 space-y-10">
          {!hasAccounts && <PayoutAccountEmpty onAddAccount={openAdd} compact />}

          <BalanceBand
            balance={balance}
            accounts={accounts}
            requesting={requesting}
            onRequestPayout={requestPayout}
          />

          <PayoutStats summary={summary} upcoming={upcoming} />

          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <EarningsChart earnings={earnings} />
            <PayoutHistory payouts={payouts} onCheckAccount={() => setTab("accounts")} />
          </div>
        </TabsContent>

        <TabsContent value="accounts" className="mt-8">
          {hasAccounts ? (
            <PayoutAccountsManager
              accounts={accounts}
              mutatingAccountId={mutatingAccountId}
              onAddAccount={openAdd}
              onSetPrimary={setPrimaryAccount}
              onRemove={removeAccount}
              onReplacePrimaryAndRemove={replacePrimaryAndRemove}
            />
          ) : (
            <PayoutAccountEmpty onAddAccount={openAdd} />
          )}
        </TabsContent>
      </Tabs>
    );
  }

  return (
    <div className={GUEST_PAGE_CLASS}>
      <div className="flex items-start gap-3">
        <SidebarToggle className="mt-1 -ml-2" />
        <div className="min-w-0 flex-1">
          <GuestPageHeader
            title="Payouts"
            summary={loading || error ? undefined : summaryLine}
          />
        </div>
      </div>
      <div className="mt-8">{body}</div>

      <AddPayoutMethodModal open={addOpen} onOpenChange={setAddOpen} onAdded={reload} />
    </div>
  );
}
