import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

const PROMISES = [
  {
    title: "No setup fee",
    description: "Listing is free, always.",
  },
  {
    title: "Flat commission",
    description: "No tiers, no surprise cuts.",
  },
  {
    title: "Direct payouts",
    description: "Settled to your account.",
  },
] as const;

/** Homepage host-acquisition band: the flat-commission pitch and CTAs. */
export function ForHostsSection() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-360 px-4 py-16 sm:px-6 lg:px-12 lg:py-24">
        <div className="relative overflow-hidden rounded-[28px] bg-primary-dark px-6 py-12 sm:px-10 sm:py-14 lg:px-16 lg:py-18">
          <div className="relative max-w-170">
            <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.18em] text-warm-accent">
              04 — For hosts
            </p>

            <h2 className="mb-6 text-balance font-sans text-[clamp(32px,4vw,60px)] font-semibold leading-none tracking-[-0.04em] text-primary-foreground">
              Got a place you&apos;d love to share?{" "}
              <span className="block font-display font-normal italic text-warm-accent">
                Tell us about it.
              </span>
            </h2>

            <p className="mb-9 max-w-130 text-[17px] leading-[1.55] text-primary-foreground/70">
              We&apos;re a new platform looking for our first hosts. No setup fee, no
              subscription — we only earn a small flat commission when your property
              gets booked. Payouts in INR, straight to your bank.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/become-host"
                className="inline-flex items-center gap-2.5 rounded-full bg-warm-accent px-6.5 py-4 text-base font-semibold tracking-[-0.01em] text-primary-dark transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark"
              >
                List your place
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 px-5.5 py-4 text-base font-medium text-primary-foreground transition-colors hover:border-primary-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
              >
                How it works
              </Link>
            </div>

            {/* Promises, not stats */}
            <ul className="mt-12 grid max-w-145 grid-cols-1 gap-5 border-t border-primary-foreground/12 pt-7 sm:grid-cols-3 sm:gap-8">
              {PROMISES.map((p) => (
                <li key={p.title}>
                  <div className="mb-1.5 flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-warm-accent" strokeWidth={2.25} />
                    <span className="text-[15px] font-semibold text-primary-foreground">
                      {p.title}
                    </span>
                  </div>
                  <p className="text-[13px] leading-normal text-primary-foreground/70">
                    {p.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
