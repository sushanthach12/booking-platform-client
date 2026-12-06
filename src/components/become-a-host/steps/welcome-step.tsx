import { Button } from "@/components/ui/button";
import { MAX_LISTING_PHOTOS } from "@/constant/app.constant";
import { WizardHeader } from "../wizard-shell";

interface WelcomeStepProps {
  onStart: () => void;
  onExit: () => void;
}

/** Order matters here, so the numbers stay. Matches the five wizard steps. */
const OVERVIEW = [
  {
    title: "Tell us about your place",
    description:
      "Choose the property type, give it a title and description, and add the address.",
  },
  {
    title: "Set your price and amenities",
    description:
      "Pick a nightly rate in rupees, your stay rules, and what guests can use.",
  },
  {
    title: "Add photos and publish",
    description: `Upload up to ${MAX_LISTING_PHOTOS} photos and choose which one is your cover.`,
  },
] as const;

/** Step 0: what listing involves, before the first form. */
export const WelcomeStep = ({ onStart, onExit }: WelcomeStepProps) => {
  return (
    <div className="flex h-dvh w-full flex-col bg-background">
      <WizardHeader onExit={onExit} exitLabel="Exit" />

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto grid min-h-full w-full max-w-6xl content-center gap-12 px-6 py-12 lg:grid-cols-2 lg:gap-24 lg:px-12">
          <div className="max-w-130">
            <h1 className="mb-5 text-balance font-display text-[clamp(34px,4.4vw,56px)] font-medium leading-[1.08] tracking-[-0.025em] text-foreground">
              It&apos;s easy to list your place on Stayly
            </h1>
            <p className="text-pretty text-[17px] leading-relaxed text-muted-foreground">
              No setup fee and no subscription. We charge one flat commission,
              only when you get booked. Each step saves as you go, so you can
              stop and finish later.
            </p>
          </div>

          <ol className="divide-y divide-border">
            {OVERVIEW.map((step, i) => (
              <li
                key={step.title}
                className="flex gap-5 py-7 first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-sm font-medium tabular-nums text-muted-foreground"
                >
                  {i + 1}
                </span>
                <div className="pt-1">
                  <h2 className="mb-1.5 font-display text-xl font-medium tracking-[-0.015em] text-foreground">
                    {step.title}
                  </h2>
                  <p className="text-pretty text-base leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </main>

      <footer className="shrink-0 border-t border-border bg-background">
        <div className="flex justify-end px-6 py-4 lg:px-12">
          <Button
            type="button"
            onClick={onStart}
            className="h-12 w-full rounded-xl px-8 text-base font-semibold hover:bg-primary-dark sm:w-auto"
          >
            Get started
          </Button>
        </div>
      </footer>
    </div>
  );
};
