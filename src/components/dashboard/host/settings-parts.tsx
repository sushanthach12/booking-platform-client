import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

const ROW_CLASS = "flex items-center gap-4 px-5 py-4";

/**
 * One settings row: icon, label and a line of detail. With `href` the whole
 * row is a link with a chevron; without it the row is read-only information.
 */
export function SettingsRow({
  icon: Icon,
  label,
  description,
  href,
  action,
}: {
  icon: LucideIcon;
  label: string;
  description: React.ReactNode;
  href?: string;
  action?: React.ReactNode;
}) {
  const content = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-muted text-foreground">
        <Icon className="size-4" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-foreground">{label}</span>
        <span className="mt-0.5 block text-pretty text-sm text-muted-foreground">{description}</span>
      </span>
      {action}
      {href && <ChevronRight className="size-4 shrink-0 text-muted-subtle" aria-hidden />}
    </>
  );

  if (!href) return <div className={ROW_CLASS}>{content}</div>;
  return (
    <Link
      href={href}
      className={`${ROW_CLASS} transition-colors hover:bg-background-muted/70 focus-visible:bg-background-muted/70 focus-visible:outline-none`}
    >
      {content}
    </Link>
  );
}

/** A titled group of settings rows in one bordered panel. */
export function SettingsSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3 font-display text-xl font-medium tracking-[-0.015em] text-foreground">
        {title}
      </h2>
      <div className="divide-y divide-border overflow-hidden rounded-[22px] border border-border bg-card">
        {children}
      </div>
    </section>
  );
}
