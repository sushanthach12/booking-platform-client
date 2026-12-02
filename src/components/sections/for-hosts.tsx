import Link from "next/link";

/**
 * Homepage host band. Describes what hosting on Stayly involves (listing,
 * pricing, availability, dashboard) without commercial claims, and links to
 * onboarding. Uses the inverse surface so it stays dark-forest in both themes.
 */
export function ForHostsSection() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-360 px-6 pt-12 pb-16 lg:px-12 lg:pt-16 lg:pb-24">
        <div className="flex flex-col gap-8 rounded-[22px] bg-surface-inverse px-6 py-12 text-surface-inverse-foreground sm:px-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:px-16">
          <div className="max-w-140">
            <h2 className="mb-4 text-pretty font-display text-section font-medium leading-tight tracking-[-0.02em]">
              Host your place on Stayly
            </h2>
            <p className="text-pretty text-[17px] leading-relaxed text-surface-inverse-foreground/75">
              Create a listing, set your nightly price and the dates you&apos;re
              available, and manage booking requests from your host dashboard.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href="/become-host"
              className="inline-flex h-12 items-center rounded-xl bg-warm-accent px-6 text-base font-semibold text-warm-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-inverse"
            >
              List your place
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex h-12 items-center rounded-xl border border-surface-inverse-foreground/25 px-5 text-base font-medium transition-colors hover:border-surface-inverse-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface-inverse-foreground/60"
            >
              How hosting works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
