import { SUPPORT_EMAIL } from "@/constant/app.constant";
import Link from "next/link";

interface ContactCtaProps {
  /** Headline override. */
  title?: string;
  /** Supporting line override. */
  description?: string;
}

/**
 * Closing "still need a hand?" band shared by the Help and legal pages. Mirrors
 * the dark for-hosts band on the homepage.
 */
export function ContactCta({
  title = "Still need a hand?",
  description = "Our support team is real, reachable and based in India. Drop us a line and we'll get back within one business day.",
}: ContactCtaProps) {
  return (
    <div className="mt-14 w-full md:mt-20">
      <div className="flex flex-col gap-8 rounded-[22px] bg-surface-inverse px-6 py-10 text-surface-inverse-foreground sm:px-10 sm:py-12 xl:flex-row xl:items-end xl:justify-between xl:gap-12">
        <div className="max-w-130">
          <h2 className="mb-3 text-pretty font-display text-[clamp(24px,2.4vw,32px)] font-medium leading-tight tracking-[-0.02em]">
            {title}
          </h2>
          <p className="text-pretty text-base leading-relaxed text-surface-inverse-foreground/75">
            {description}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            href="/contact"
            className="inline-flex h-12 items-center rounded-xl bg-warm-accent px-6 text-base font-semibold text-warm-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-inverse"
          >
            Contact us
          </Link>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="inline-flex h-12 items-center rounded-xl border border-surface-inverse-foreground/25 px-5 text-base font-medium transition-colors hover:border-surface-inverse-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface-inverse-foreground/60"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
