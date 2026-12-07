"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { IPayoutAccount } from "@/domain/interfaces";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import {
  BadgeCheck,
  Landmark,
  Loader2,
  MoreHorizontal,
  Star,
  Trash2,
} from "lucide-react";

/**
 * Host-facing wording for the Cashfree beneficiary states that need the host to
 * wait or act. "verified" is the normal state, so it's shown as quiet text in
 * the details line instead of a pill.
 */
const STATUS: Record<
  string,
  { label: string; helper: string; pill: string; dot: string }
> = {
  initiated: {
    label: "Verifying",
    helper:
      "We're checking this account with your bank. This usually takes a few minutes, and Pay out unlocks once it's done.",
    pill: "bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  invalid: {
    label: "Couldn't verify",
    helper:
      "These details don't match your bank's records. Remove this account and add it again with the details from your passbook.",
    pill: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
  failed: {
    label: "Verification failed",
    helper:
      "Something went wrong on our side while checking this account. Remove it and add it again.",
    pill: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

interface AccountRowProps {
  account: IPayoutAccount;
  busy: boolean;
  onSetPrimary: () => void;
  onRemove: () => void;
}

/** One linked bank account: bank, masked number, status, and a menu to make it primary or remove it. */
export function AccountRow({
  account,
  busy,
  onSetPrimary,
  onRemove,
}: AccountRowProps) {
  const status = account.beneficiaryStatus
    ? STATUS[account.beneficiaryStatus]
    : undefined;
  const verified = account.beneficiaryStatus === "verified";
  const name = `${account.bankName} •••• ${account.last4}`;

  return (
    <li className="py-5">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background-muted text-foreground">
          <Landmark className="size-5" strokeWidth={1.75} aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <p className="truncate text-[15px] font-medium text-foreground">
              {account.bankName}
            </p>
            {account.isPrimary && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                <Star className="size-3 fill-warm-accent text-warm-accent" aria-hidden />
                Primary
              </span>
            )}
            {status && (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                  status.pill,
                )}
              >
                <span
                  className={cn("size-1.5 rounded-full", status.dot)}
                  aria-hidden
                />
                {status.label}
              </span>
            )}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
            <span>
              {account.accountType} •••• {account.last4}
            </span>
            <span aria-hidden>·</span>
            {verified && (
              <>
                <span className="inline-flex items-center gap-1">
                  <BadgeCheck
                    className="size-3.5 text-emerald-600"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  Verified
                </span>
                <span aria-hidden>·</span>
              </>
            )}
            <span>Added {format(parseISO(account.addedAt), "d MMM yyyy")}</span>
          </p>
          {status && (
            <p className="mt-2.5 max-w-[62ch] text-[13px] leading-relaxed text-muted-foreground">
              {status.helper}
            </p>
          )}
        </div>

        {busy ? (
          <span
            className="flex size-9 shrink-0 items-center justify-center"
            role="status"
            aria-label="Updating account"
          >
            <Loader2
              className="size-4 animate-spin text-muted-foreground"
              aria-hidden
            />
          </span>
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            {!account.isPrimary && verified && (
              <Button
                variant="outline"
                onClick={onSetPrimary}
                className="h-9 rounded-xl px-3.5 text-sm max-sm:hidden"
                aria-label={`Make ${name} your primary account`}
              >
                Make primary
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
                  aria-label={`Options for ${name}`}
                >
                  <MoreHorizontal className="size-4" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!account.isPrimary && verified && (
                  <DropdownMenuItem
                    onClick={onSetPrimary}
                    className="sm:hidden"
                  >
                    <Star className="size-4" aria-hidden />
                    Make primary
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem variant="destructive" onClick={onRemove}>
                  <Trash2 className="size-4" aria-hidden />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </li>
  );
}
