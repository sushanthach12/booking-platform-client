import { formatCurrency } from "@/lib/utils/currency";

/**
 * Phone-only bar pinned to the bottom of the property page. Keeps the
 * nightly rate in view and jumps to the booking widget, which sits below the
 * listing details on small screens.
 */
export function MobileReserveBar({ amount, currency }: { amount: number; currency: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-display text-lg font-medium text-foreground">
            {formatCurrency(amount, currency)}
          </span>{" "}
          / night
        </p>
        <a
          href="#reserve"
          className="inline-flex h-11 items-center rounded-[14px] bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Check availability
        </a>
      </div>
    </div>
  );
}
