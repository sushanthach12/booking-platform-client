"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState, useSyncExternalStore } from "react";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getAuthUseCase } from "@/domain/di";
import { useAuth } from "@/hooks/use-auth";
import {
  BookOpen,
  ChevronDown,
  Home,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { toastError } from "@/lib/utils/toast";
import UserAvatar from "../shared/user-avatar";

/** Menu rows: neutral wash on hover, radius nested inside the 18px panel (18 − 6px padding). */
const ITEM_CLASS =
  "cursor-pointer gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium text-foreground focus:bg-background-muted focus:text-foreground [&_svg]:text-muted-foreground focus:[&_svg]:text-foreground";

export interface HeaderUserMenuProps {
  className?: string;
  becomeHostButtonClassName?: string;
  authButtonClassName?: string;
  onBecomeHost?: () => void;
  onOpenAuth?: () => void;
}

export function HeaderUserMenu({
  className,
  authButtonClassName,
  onOpenAuth,
}: HeaderUserMenuProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const handleAuthClick = onOpenAuth ?? (() => setAuthOpen(true));

  const handleLogout = useCallback(async () => {
    try {
      await getAuthUseCase().logout();
      router.refresh();
    } catch (err) {
      toastError(err, "Couldn't log you out. Please try again.");
    }
  }, [router]);

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "Account";

  const isHost = user?.isHost ?? false;

  // Render a neutral placeholder on the server (and first paint) so both
  // SSR and client produce identical HTML — no hydration mismatch.
  if (!mounted) {
    return (
      <div className={className ?? "flex items-center gap-1"}>
        <div className="h-9 w-24" />
        <div className="h-9 w-20" />
      </div>
    );
  }

  return (
    <>
      <div className={className ?? "flex items-center gap-1"}>
        {/* ── Auth area ── */}
        {isAuthenticated && user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-card pl-1 pr-2.5 shadow-[0_1px_2px_rgba(42,59,46,0.06)] outline-none transition-[border-color,box-shadow] duration-150 hover:border-foreground/20 hover:shadow-[0_2px_8px_-2px_rgba(42,59,46,0.14)] focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-foreground/20 data-[state=open]:shadow-[0_2px_8px_-2px_rgba(42,59,46,0.14)]"
                aria-label="Open user menu"
              >
                <UserAvatar image={user.avatar ?? ""} name={displayName} />
                <ChevronDown
                  className="size-4 text-muted-foreground transition-transform duration-150 in-data-[state=open]:rotate-180"
                  strokeWidth={1.75}
                  aria-hidden
                />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-64 rounded-[18px] border border-border p-1.5 shadow-[0_12px_32px_-12px_rgba(42,59,46,0.22)]"
            >
              {/* Identity block */}
              <div className="flex items-center gap-3 px-2.5 pb-3 pt-2.5">
                <UserAvatar image={user.avatar ?? ""} name={displayName} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <DropdownMenuSeparator className="mx-1.5 my-1 bg-border" />

              <DropdownMenuItem asChild className={ITEM_CLASS}>
                <Link href="/dashboard">
                  <UserIcon className="size-4 shrink-0" strokeWidth={1.75} />
                  My account
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className={ITEM_CLASS}>
                <Link href="/dashboard/bookings">
                  <BookOpen className="size-4 shrink-0" strokeWidth={1.75} />
                  My bookings
                </Link>
              </DropdownMenuItem>
              {isHost && (
                <DropdownMenuItem asChild className={ITEM_CLASS}>
                  <Link href="/dashboard/host/overview">
                    <Home className="size-4 shrink-0" strokeWidth={1.75} />
                    Host dashboard
                  </Link>
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator className="mx-1.5 my-1 bg-border" />

              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium text-destructive focus:bg-red-50 focus:text-destructive [&_svg]:text-destructive"
              >
                <LogOut className="size-4 shrink-0" strokeWidth={1.75} />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            variant="default"
            size="sm"
            onClick={handleAuthClick}
            className={
              authButtonClassName ??
              "rounded-xl bg-primary hover:bg-primary-dark text-primary-foreground font-semibold"
            }
          >
            Log in
          </Button>
        )}
      </div>

      {onOpenAuth == null && (
        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      )}
    </>
  );
}
