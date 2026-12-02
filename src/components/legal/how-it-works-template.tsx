import { Check } from "lucide-react";
import Link from "next/link";
import {
  HOST_FAQS,
  HOST_PROMISES,
  HOST_STEPS,
} from "./content/how-it-works.content";
import { InfoAccordion } from "./info-accordion";
import { InfoBody } from "./info-body";
import { InfoShell } from "./info-shell";

/**
 * /how-it-works — public, no-auth explainer of the host journey. Mirrors the
 * legal/help page chrome (InfoShell + sticky TOC) and closes with a CTA into
 * the listing wizard.
 */
export function HowItWorksTemplate() {
  const toc = [
    ...HOST_STEPS.map((s) => ({ id: s.id, label: s.title })),
    { id: "faqs", label: "Host FAQs" },
  ];

  return (
    <InfoShell
      title="From your place to"
      titleAccent="your first payout."
      intro="A new platform built for first-time and seasoned hosts alike. No setup fee, no subscription — just a simple, flat commission when you get booked. Here’s how hosting on Stayly works, end to end."
    >
      <InfoBody toc={toc}>
        <div className="flex flex-col gap-14 md:gap-16">
          {/* Steps: the order is the content, so the number stays. */}
          <ol className="flex flex-col gap-10">
            {HOST_STEPS.map((step, index) => (
              <li
                key={step.id}
                id={step.id}
                className="flex scroll-mt-28 gap-5 md:gap-6"
              >
                <span
                  aria-hidden
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-sm font-medium tabular-nums text-muted-foreground"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 max-w-[68ch] pt-0.5">
                  <h2 className="mb-2.5 font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
                    {step.title}
                  </h2>
                  {step.body.map((paragraph, i) => (
                    <p
                      key={i}
                      className={`text-base leading-relaxed text-foreground/75 ${i > 0 ? "mt-3" : ""}`}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          <ul className="grid gap-3 sm:grid-cols-3">
            {HOST_PROMISES.map((p) => (
              <li
                key={p.title}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <p className="mb-1 flex items-center gap-2 text-[15px] font-medium text-foreground">
                  <Check className="size-4 text-primary" aria-hidden />
                  {p.title}
                </p>
                <p className="pl-6 text-sm leading-relaxed text-muted-foreground">
                  {p.description}
                </p>
              </li>
            ))}
          </ul>

          <div id="faqs" className="scroll-mt-28">
            <h2 className="mb-5 font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
              Host FAQs
            </h2>
            <InfoAccordion sections={HOST_FAQS} defaultOpenId="" />
          </div>

          {/* CTA into the listing wizard — matches the homepage host band. */}
          <div className="flex flex-col gap-8 rounded-[22px] bg-surface-inverse px-6 py-10 text-surface-inverse-foreground sm:px-10 sm:py-12 xl:flex-row xl:items-end xl:justify-between xl:gap-12">
            <div className="max-w-130">
              <h2 className="mb-3 text-pretty font-display text-[clamp(24px,2.4vw,32px)] font-medium leading-tight tracking-[-0.02em]">
                List your place in minutes
              </h2>
              <p className="text-pretty text-base leading-relaxed text-surface-inverse-foreground/75">
                Start a draft for free — there’s no setup fee and nothing goes
                live until you publish.
              </p>
            </div>
            <Link
              href="/become-host"
              className="inline-flex h-12 shrink-0 items-center self-start rounded-xl bg-warm-accent px-6 text-base font-semibold text-warm-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-inverse xl:self-auto"
            >
              List your place
            </Link>
          </div>
        </div>
      </InfoBody>
    </InfoShell>
  );
}
