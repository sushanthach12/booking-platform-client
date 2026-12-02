"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { getAuthUseCase } from "@/domain/di";
import { useAuth } from "@/hooks/use-auth";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import AppLogo from "../shared/app-logo";
import UserAvatar from "../shared/user-avatar";
import { Button } from "../ui/button";
import { HeaderUserMenu } from "./header-user-menu";
import { STAY_NAV_LINKS } from "./nav-links";

const NAV_LINKS = STAY_NAV_LINKS;

export function Header({ hostDashboard = false }: { hostDashboard?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const { requireAuth, authOpen, setAuthOpen } = useAuthGuard();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleBecomeAHost = () =>
    requireAuth("/become-host", () => router.push("/become-host"));

  const handleMobileLogout = useCallback(async () => {
    setMobileOpen(false);
    const authUseCase = getAuthUseCase();
    await authUseCase.logout();
    router.refresh();
  }, [router]);

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "Account";

  const isActive = (href: string) => {
    if (href === "/search" && pathname === "/search") return true;
    return false;
  };

  return (
    <>
      <header
        className="sticky top-0 z-50 isolate"
        data-header
      >
        {/* Soft edge instead of a hard border: one frosted layer that runs
            40px past the bar and is masked out with an eased falloff, so
            content dissolves under the header rather than meeting a line. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(100%+2.5rem)] bg-background/92 backdrop-blur-lg mask-[linear-gradient(to_bottom,black_calc(100%-2.5rem),rgb(0_0_0/0.75)_calc(100%-1.75rem),rgb(0_0_0/0.35)_calc(100%-1rem),transparent)]"
        />
        <div className="max-w-360 mx-auto px-6 lg:px-12 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-11">
            <AppLogo light={false} />

            {!hostDashboard && (
              <nav className="hidden md:flex items-center gap-7">
                {NAV_LINKS.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:underline-offset-8"
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3.5">
            <button
              type="button"
              onClick={handleBecomeAHost}
              className="rounded-md text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              List your place
            </button>
            <HeaderUserMenu
              onBecomeHost={handleBecomeAHost}
              onOpenAuth={() => setAuthOpen(true)}
              becomeHostButtonClassName="hidden"
              authButtonClassName="rounded-xl bg-primary hover:bg-primary-dark text-primary-foreground text-sm font-semibold transition-colors"
            />
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <Button
              variant="ghost"
              className="size-10 rounded-xl transition-colors text-muted-foreground hover:bg-muted"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile drawer */}
        <div
          id="mobile-menu"
          className={`md:hidden overflow-hidden bg-background transition-all duration-300 ease-out ${
            mobileOpen ? "max-h-96 opacity-100" : "invisible max-h-0 opacity-0"
          }`}
        >
          <div className="px-6 py-5 flex flex-col gap-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
              >
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleBecomeAHost();
              }}
              className="px-3 py-3 text-left text-sm font-medium text-foreground hover:bg-muted rounded-lg transition-colors"
            >
              List your place
            </button>
            {mounted && (
              <>
                <div className="h-px bg-border my-2" />
                {isAuthenticated && user ? (
                  <>
                    <div className="flex items-center gap-3 px-3 py-2">
                      <UserAvatar
                        image={user.avatar ?? ""}
                        name={displayName}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {displayName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                    >
                      My account
                    </Link>
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={handleMobileLogout}
                      className="px-3 py-3 text-sm font-medium text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg text-left transition-colors w-full"
                    >
                      Log out
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="default"
                    size="lg"
                    onClick={() => {
                      setAuthOpen(true);
                      setMobileOpen(false);
                    }}
                    className="w-full py-3 text-sm font-bold rounded-xl bg-primary hover:bg-primary-dark text-primary-foreground transition-all"
                  >
                    Log in
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
