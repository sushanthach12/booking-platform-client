"use client";

import { useDashboardSidebar } from "@/components/dashboard/sidebar-context";
import { cn } from "@/lib/utils";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

/**
 * Desktop-only button that collapses or expands the dashboard sidebar. The
 * icon shows what a click will do: "close" while the sidebar is open,
 * "open" while it is collapsed. Hidden below `lg`, where the sidebar is a drawer.
 */
export function SidebarToggle({ className }: { className?: string }) {
  const { collapsed, toggle } = useDashboardSidebar();
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const label = collapsed ? "Show sidebar" : "Hide sidebar";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-expanded={!collapsed}
      title={label}
      className={cn(
        "hidden size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex",
        className,
      )}
    >
      <Icon className="size-5" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
