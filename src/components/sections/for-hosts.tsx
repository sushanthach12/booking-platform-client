import { ArrowRight } from "lucide-react";
import Link from "next/link";

const PROMISES = [
  {
    title: "No setup fee",
    description: "Listing your place is free.",
  },
  {
    title: "Flat commission",
    description: "One rate on every booking.",
  },
  {
    title: "Direct payouts",
    description: "Paid to your bank in INR.",
  },
] as const;

/** Homepage host-acquisition band: the flat-commission pitch and CTAs. */
export function ForHostsSection() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 lg:px-12 lg:py-24">
        <div className="relative overflow-hidden rounded-[28px] bg-primary-dark px-6 py-12 sm:px-10 sm:py-14 lg:px-16 lg:py-18">
          <div className="relative max-w-170">
            <h2 className="mb-5 text-balance font-display text-[clamp(28px,3.2vw,44px)] font-medium leading-tight tracking-[-0.02em] text-primary-foreground">
              Got a place you&apos;d love to share? List it on Stayly.
            </h2>

            <p className="mb-9 max-w-130 text-pretty text-[17px] leading-relaxed text-primary-foreground/75">
              We&apos;re new and looking for our first hosts. There&apos;s no
              subscription, and we only earn when a guest books.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/become-host"
                className="inline-flex items-center gap-2.5 rounded-full bg-warm-accent px-6.5 py-4 text-base font-semibold tracking-[-0.01em] text-warm-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark"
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

            <ul className="mt-12 grid max-w-145 grid-cols-1 gap-5 border-t border-primary-foreground/12 pt-7 sm:grid-cols-3 sm:gap-8">
              {PROMISES.map((p) => (
                <li key={p.title}>
                  <p className="mb-1 text-[15px] font-semibold text-primary-foreground">
                    {p.title}
                  </p>
                  <p className="text-sm leading-normal text-primary-foreground/75">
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
