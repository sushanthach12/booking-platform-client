"use client";

import { HeaderUserMenu } from "@/components/header/header-user-menu";
import { STAY_NAV_LINKS } from "@/components/header/nav-links";
import AppLogo from "@/components/shared/app-logo";
import { cn } from "@/lib/utils";

export interface SearchHeaderProps {
  /** Currently selected property types from the search filters. */
  propertyTypes?: string[];
  /** Replace the property-type filter (empty array = all stays). */
  onPropertyTypesChange?: (types: string[]) => void;
}

/**
 * Compact header for the search page. Category tabs drive the property-type
 * filter in place instead of navigating, so results update without a reload.
 */
export function SearchHeader({
  propertyTypes = [],
  onPropertyTypesChange,
}: SearchHeaderProps = {}) {
  const activeType =
    propertyTypes.length === 0
      ? ""
      : propertyTypes.length === 1
        ? propertyTypes[0]
        : null;

  return (
    <header
      className="sticky top-0 z-40 shrink-0 border-b border-border bg-card"
      data-header
    >
      <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-8">
        <div className="flex items-center gap-8">
          <AppLogo />

          <nav aria-label="Stay categories" className="hidden items-center gap-0.5 lg:flex">
            {STAY_NAV_LINKS.map(({ label, type }) => {
              const active = activeType === type;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onPropertyTypesChange?.(type ? [type] : [])}
                  className={cn(
                    "relative rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {label}
                  {active && (
                    <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-warm-accent" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <HeaderUserMenu becomeHostButtonClassName="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:flex" />
      </div>
    </header>
  );
}
