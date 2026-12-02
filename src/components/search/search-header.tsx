"use client";

import { HeaderUserMenu } from "@/components/header/header-user-menu";
import AppLogo from "@/components/shared/app-logo";

/**
 * Search page header. From `lg` it is a three-column row whose first column
 * matches the filter sidebar (w-72), so the centre slot (the search bar)
 * starts on the same edge as the results grid. Below `lg` the slot is hidden;
 * the template renders search inputs in their own row instead.
 */
export function SearchHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header
      className="sticky top-0 z-40 shrink-0 border-b border-border bg-background"
      data-header
    >
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)_auto] lg:gap-0 lg:px-0">
        <div className="lg:px-6">
          <AppLogo />
        </div>
        {children && <div className="hidden min-w-0 lg:block lg:px-6">{children}</div>}
        <div className="lg:px-6">
          <HeaderUserMenu becomeHostButtonClassName="hidden" />
        </div>
      </div>
    </header>
  );
}
