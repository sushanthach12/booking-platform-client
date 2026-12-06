"use client";

import type { User } from "@/domain/entities";
import { COOKIE_KEYS, getCookie } from "@/lib/utils/cookies";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

function isHost(): boolean {
  const raw = getCookie(COOKIE_KEYS.AUTH_USER);
  if (!raw) return false;
  try {
    const user = JSON.parse(raw) as User;
    return !!(user.role === "host" || user.isHost);
  } catch {
    return false;
  }
}

const noopSubscribe = () => () => {};

/**
 * Renders host-only pages for signed-in hosts; sends guests to their bookings
 * and signed-out visitors home. Cookies are only readable in the browser, so
 * the server snapshot is "not a host" and the check runs after hydration,
 * keeping server and first client render identical.
 */
export function HostGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const allowed = useSyncExternalStore(noopSubscribe, isHost, () => false);

  useEffect(() => {
    if (!getCookie(COOKIE_KEYS.AUTH_USER)) {
      router.replace("/");
      return;
    }
    if (!isHost()) router.replace("/dashboard/bookings");
  }, [router]);

  return allowed ? <>{children}</> : null;
}
