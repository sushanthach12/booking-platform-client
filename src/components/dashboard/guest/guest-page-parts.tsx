import type { LucideIcon } from "lucide-react";

/** Full-width page frame shared by the guest dashboard's list pages. */
export const GUEST_PAGE_CLASS = "flex w-full flex-1 flex-col px-5 py-8 sm:px-8 lg:px-10 lg:py-12";

/** Grid for card lists: one column on phones, up to four on wide screens. */
export const GUEST_CARD_GRID_CLASS =
  "grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3 min-[1680px]:grid-cols-4";

/** Cards in the first row at the widest (4-column) grid — loaded eagerly for LCP. */
export const GUEST_CARD_FIRST_ROW = 4;

/** Page title with an optional one-line summary under it and actions on the right. */
export function GuestPageHeader({
  title,
  summary,
  actions,
}: {
  title: string;
  summary?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="font-display text-[clamp(28px,3vw,36px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
          {title}
        </h1>
        {summary && <p className="mt-1.5 text-[15px] text-muted-foreground">{summary}</p>}
      </div>
      {actions}
    </header>
  );
}

/** Quiet empty / error state that sits inside the list area. */
export function GuestEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-[22px] bg-background-muted px-6 py-16 text-center sm:py-20">
      <span className="flex size-12 items-center justify-center rounded-full bg-card text-primary shadow-sm">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <h2 className="mt-4 font-display text-lg font-medium tracking-[-0.015em] text-foreground">
        {title}
      </h2>
      <p className="mt-1 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Primary button style used on the landing page. */
export const GUEST_PRIMARY_BUTTON_CLASS =
  "h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-dark";

/** Trigger style for the underlined (line) tabs used across dashboard pages. */
export const LINE_TAB_TRIGGER_CLASS =
  "h-auto flex-none px-0 pb-3 pt-0 text-[15px] text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px after:bg-primary data-[state=active]:text-foreground";

/** Count pill that sits inside a line tab. */
export function TabCount({ value }: { value: number }) {
  return (
    <span className="rounded-full bg-background-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
      {value}
    </span>
  );
}
