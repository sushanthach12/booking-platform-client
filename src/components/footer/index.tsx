import Link from "next/link";
import { ListYourPlaceLink } from "../become-a-host/list-your-place-link";
import AppLogo from "../shared/app-logo";

const FOOTER_LINKS = [
  { label: "Help", href: "/help" },
  { label: "Contact", href: "/contact" },
  { label: "List your place", href: "/become-host" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
] as const;

const LINK_CLASS =
  "inline-flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground";

/** Site footer: wordmark, utility links and copyright. */
export function Footer() {
  return (
    <footer className="border-t border-border bg-background-muted">
      <div className="mx-auto flex max-w-360 flex-wrap items-center justify-between gap-6 px-6 py-9 lg:px-12">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <AppLogo className="[&>span]:text-lg" />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LINKS.map(({ label, href }) =>
              href === "/become-host" ? (
                <ListYourPlaceLink key={label} className={LINK_CLASS}>
                  {label}
                </ListYourPlaceLink>
              ) : (
                <Link key={label} href={href} className={LINK_CLASS}>
                  {label}
                </Link>
              ),
            )}
          </nav>
        </div>

        <p className="text-[13px] text-muted-foreground">
          © {new Date().getFullYear()} Stayly
        </p>
      </div>
    </footer>
  );
}
