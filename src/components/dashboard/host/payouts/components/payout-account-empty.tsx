import {
  GUEST_PRIMARY_BUTTON_CLASS,
  GuestEmptyState,
} from "@/components/dashboard/guest/guest-page-parts";
import { Button } from "@/components/ui/button";
import { Landmark, Plus } from "lucide-react";

interface PayoutAccountEmptyProps {
  onAddAccount: () => void;
  /** Banner form for the top of Overview; the full empty state otherwise. */
  compact?: boolean;
}

const TITLE = "Add a bank account to get paid";
const DESCRIPTION =
  "Tell us which Indian bank account your earnings should go to. We check the details with your bank, and only ever show the last four digits.";

/**
 * Shown while the host has no payout account. On Overview it's a banner above
 * the balances, so the figures stay visible; on Accounts it fills the tab.
 */
export function PayoutAccountEmpty({ onAddAccount, compact = false }: PayoutAccountEmptyProps) {
  const addButton = (
    <Button onClick={onAddAccount} className={GUEST_PRIMARY_BUTTON_CLASS}>
      <Plus className="size-4" aria-hidden />
      Add bank account
    </Button>
  );

  if (!compact) {
    return <GuestEmptyState icon={Landmark} title={TITLE} description={DESCRIPTION} action={addButton} />;
  }

  return (
    <div className="flex flex-col gap-4 rounded-[22px] bg-warm-accent-subtle p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-sm">
        <Landmark className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">{TITLE}</h2>
        <p className="mt-1 max-w-[62ch] text-pretty text-sm leading-relaxed text-muted-foreground">
          {DESCRIPTION}
        </p>
      </div>
      <div className="shrink-0">{addButton}</div>
    </div>
  );
}
