"use client";

import { HeaderUserMenu } from "@/components/header/header-user-menu";
import AppLogo from "@/components/shared/app-logo";

/** Log in sits quietly on the tinted canvas; the search bar is the lead control. */
const AUTH_BUTTON_CLASS =
  "h-10 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground shadow-none hover:bg-background hover:border-foreground/25";

/**
 * Search page header.
 * - Below `lg`: plain white bar with a bottom rule (mobile layout unchanged).
 * - From `lg`: no rule; it shares the tinted canvas with the filter rail.
 *   Column 1 matches the rail (w-72). Column 2 spans the results sheet and is
 *   itself a [1fr | bar | 1fr] grid, so the search bar is centred over the
 *   results, not pinned to the rail edge.
 */
export function SearchHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header
      className="sticky top-0 z-40 shrink-0 border-b border-border bg-background lg:static lg:border-0 lg:bg-background-muted"
      data-header
    >
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:h-18 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-0 lg:px-0">
        <div className="lg:px-6">
          <AppLogo />
        </div>

        <div className="contents lg:grid lg:grid-cols-[1fr_minmax(0,42rem)_1fr] lg:items-center lg:gap-6 lg:px-8">
          <span className="hidden lg:block" aria-hidden />
          {children && <div className="hidden min-w-0 lg:block">{children}</div>}
          <div className="lg:justify-self-end">
            <HeaderUserMenu
              becomeHostButtonClassName="hidden"
              authButtonClassName={AUTH_BUTTON_CLASS}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
