import { ArrowRight, Inbox, PencilLine } from "lucide-react";
import Link from "next/link";

interface Item {
  key: string;
  icon: typeof Inbox;
  text: string;
  action: string;
  href: string;
}

/**
 * Things only the host can move forward: booking requests waiting for a reply
 * and listings that aren't finished. Renders nothing when there are none.
 */
export function NeedsAttention({ pendingRequests, drafts }: { pendingRequests: number; drafts: number }) {
  const items: Item[] = [];
  if (pendingRequests > 0) {
    items.push({
      key: "requests",
      icon: Inbox,
      text:
        pendingRequests === 1
          ? "1 booking request is waiting for your reply"
          : `${pendingRequests} booking requests are waiting for your reply`,
      action: "Review",
      href: "/dashboard/host/reservations?tab=requests",
    });
  }
  if (drafts > 0) {
    items.push({
      key: "drafts",
      icon: PencilLine,
      text: drafts === 1 ? "1 listing isn't finished yet" : `${drafts} listings aren't finished yet`,
      action: "Finish",
      href: "/dashboard/host/listings",
    });
  }
  if (items.length === 0) return null;

  return (
    <ul aria-label="Needs your attention" className="space-y-2">
      {items.map(({ key, icon: Icon, text, action, href }) => (
        <li key={key}>
          <Link
            href={href}
            className="group flex items-center gap-3 rounded-[18px] bg-warm-accent-subtle px-4 py-3 transition-colors hover:bg-[color-mix(in_oklab,var(--warm-accent-subtle)_85%,var(--warm-accent))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon className="size-4 shrink-0 text-foreground" strokeWidth={1.75} aria-hidden />
            <span className="min-w-0 flex-1 text-[15px] text-foreground">{text}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-foreground">
              {action}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
