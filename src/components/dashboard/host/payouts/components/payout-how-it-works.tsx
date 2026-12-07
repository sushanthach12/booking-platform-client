import { CalendarCheck, Landmark, type LucideIcon, ShieldCheck, Star } from "lucide-react";

const POINTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: CalendarCheck,
    title: "Paid after check-in",
    body: "A booking's earnings become payable once your guest checks in and a short hold period ends.",
  },
  {
    icon: Star,
    title: "Sent to your primary account",
    body: "Every payout goes to your primary account, in INR. Switch it any time.",
  },
  {
    icon: ShieldCheck,
    title: "Checked with your bank",
    body: "We check new accounts with your bank as you add them. If a payout ever bounces, the money comes back to your balance.",
  },
  {
    icon: Landmark,
    title: "Removing an account",
    body: "You can't remove an account while a payout to it is on its way.",
  },
];

/** Plain-language notes on how payouts reach the host's bank, beside the account list. */
export function PayoutHowItWorks() {
  return (
    <aside aria-labelledby="payouts-how" className="rounded-[22px] bg-background-muted p-5 sm:p-6">
      <h2 id="payouts-how" className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">
        How payouts work
      </h2>
      <ul className="mt-5 space-y-5">
        {POINTS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-foreground">
              <Icon className="size-4" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-foreground">{title}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
