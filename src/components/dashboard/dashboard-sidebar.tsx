"use client";

import AppLogo from "@/components/shared/app-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/domain/entities";
import type { NavItem } from "@/domain/hooks/dashboard/use-dashboard";
import { useDashboard } from "@/domain/hooks/dashboard/use-dashboard";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Calendar,
  ChevronRight,
  CreditCard,
  Heart,
  Home,
  LayoutDashboard,
  List,
  Settings,
  Star,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { SidebarLogoutButton } from "./sidebar-logout-button";

const ICON_MAP: Record<string, React.ElementType> = {
  profile: UserIcon,
  bookings: BookOpen,
  wishlist: Heart,
  overview: LayoutDashboard,
  listings: List,
  calendar: Calendar,
  reservations: Home,
  payouts: CreditCard,
  reviews: Star,
  settings: Settings,
};

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = ICON_MAP[item.id] ?? ChevronRight;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-card text-foreground shadow-[0_1px_2px_rgb(31_46_34/0.06),0_2px_8px_rgb(31_46_34/0.04)]"
          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon
        className={cn("size-4.5 shrink-0", active && "text-primary")}
        strokeWidth={1.75}
        aria-hidden
      />
      {item.label}
    </Link>
  );
}

export function DashboardSidebar({
  isHost,
  user,
}: {
  isHost: boolean;
  user: User | null;
}) {
  const { guestNav, hostNav, activeRoute } = useDashboard(isHost);
  const displayName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
    : "";
  const initials = displayName
    .split(" ")
    .map((n) => n[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const avatarUrl = user?.avatar;

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-background-muted px-4 py-6">
      {/* Logo / brand — same wordmark as the site header */}
      <div className="mb-8 px-3">
        <AppLogo />
      </div>

      {/* Guest nav section */}
      <div className="mb-6">
        <p className="mb-1.5 px-3 text-[13px] font-medium text-muted-subtle">
          Guest
        </p>
        <nav className="flex flex-col gap-0.5">
          {guestNav.map((item) => (
            <NavLink
              key={item.id}
              item={item}
              active={activeRoute === item.id}
            />
          ))}
        </nav>
      </div>

      {/* Host nav section */}
      {isHost && (
        <div className="mb-6">
          <p className="mb-1.5 px-3 text-[13px] font-medium text-muted-subtle">
            Host
          </p>
          <nav className="flex flex-col gap-0.5">
            {hostNav.map((item) => (
              <NavLink
                key={item.id}
                item={item}
                active={activeRoute === item.id}
              />
            ))}
          </nav>
        </div>
      )}

      {/* TODO: Become a host CTA — disabled, will improve in future */}
      {/* {!isHost && (
        <div className="mb-4 px-2">
          <Button asChild variant="outline" size="sm" className="w-full rounded-xl border-slate-200 text-slate-600">
            <Link href="/become-host">Become a Host</Link>
          </Button>
        </div>
      )} */}

      {/* Spacer */}
      <div className="flex-1" />

      {/* User info at bottom */}
      <div className="border-t border-border pt-4">
        <div className="flex items-center gap-3 px-2">
          <Avatar className="size-9 shrink-0">
            <AvatarImage src={avatarUrl} alt={displayName} />
            <AvatarFallback className="bg-primary-subtle font-display text-sm font-medium text-primary-dark">
              {initials || "?"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {displayName || "Guest"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email ?? ""}
            </p>
          </div>
          <SidebarLogoutButton />
        </div>
      </div>
    </aside>
  );
}
