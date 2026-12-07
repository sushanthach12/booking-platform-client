"use client";

import { getPayoutUseCase } from "@/domain/di";
import type {
  IPayout,
  IPayoutAccount,
  IPayoutBalance,
  IPayoutEarnings,
  IPayoutSummary,
  IPayoutUpcoming,
} from "@/domain/interfaces";
import { toastError, toastSuccess } from "@/lib/utils/toast";
import { useCallback, useEffect, useState } from "react";

const EMPTY_SUMMARY: IPayoutSummary = {
  totalPaidOut: 0,
  paidOutSince: null,
  thisMonth: 0,
  currency: "INR",
};

const EMPTY_EARNINGS: IPayoutEarnings = {
  points: [],
  currency: "INR",
  yoyChange: null,
};

const EMPTY_BALANCE: IPayoutBalance = {
  payableNow: 0,
  onHold: { upcoming: 0, clearing: 0 },
  inTransit: 0,
  lifetimePaidOut: 0,
  availableBalance: 0,
  reserveBalance: 0,
  minPayoutThreshold: 0,
  currency: "INR",
};

interface PayoutsState {
  accounts: IPayoutAccount[];
  summary: IPayoutSummary;
  upcoming: IPayoutUpcoming | null;
  earnings: IPayoutEarnings;
  balance: IPayoutBalance;
  payouts: IPayout[];
  total: number;
  loading: boolean;
  /** True when the last load failed; the view shows a retry state instead of zeros. */
  error: boolean;
  requesting: boolean;
  /** Id of the account currently being mutated (set-primary / remove), if any. */
  mutatingAccountId: string | null;
}

/**
 * Loads everything the Payouts screen needs in one shot: linked accounts,
 * headline summary, the next upcoming payout, the earnings chart series, and
 * the payout history. Exposes a `reload()` for use after mutations (e.g. once
 * a new payout account is added).
 */
export function usePayouts() {
  const [state, setState] = useState<PayoutsState>({
    accounts: [],
    summary: EMPTY_SUMMARY,
    upcoming: null,
    earnings: EMPTY_EARNINGS,
    balance: EMPTY_BALANCE,
    payouts: [],
    total: 0,
    loading: true,
    error: false,
    requesting: false,
    mutatingAccountId: null,
  });

  const load = useCallback(async (signal?: { cancelled: boolean }) => {
    setState((prev) => ({ ...prev, loading: true, error: false }));
    try {
      const useCase = getPayoutUseCase();
      const [accounts, summary, upcoming, earnings, balance, history] =
        await Promise.all([
          useCase.getAccounts(),
          useCase.getSummary(),
          useCase.getUpcoming(),
          useCase.getEarnings(7),
          useCase.getBalance(),
          useCase.getPayouts({ page: 1, limit: 20 }),
        ]);

      if (signal?.cancelled) return;

      setState((prev) => ({
        ...prev,
        accounts,
        summary,
        upcoming,
        earnings,
        balance,
        payouts: history.items,
        total: history.total,
        loading: false,
      }));
    } catch (err) {
      if (signal?.cancelled) return;
      setState((prev) => ({ ...prev, loading: false, error: true }));
      toastError(err, "We couldn't load your payouts");
    }
  }, []);

  useEffect(() => {
    const signal = { cancelled: false };
    load(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [load]);

  const reload = useCallback(() => load(), [load]);

  /**
   * Triggers a host-initiated payout of the full payable balance, then reloads
   * so the balance + history reflect the new `processing` payout.
   */
  const requestPayout = useCallback(async () => {
    setState((prev) => ({ ...prev, requesting: true }));
    try {
      await getPayoutUseCase().requestPayout();
      toastSuccess("Payout requested. We'll send it to your primary account.");
      await load();
    } catch (err) {
      toastError(err, "We couldn't start the payout. Try again.");
    } finally {
      setState((prev) => ({ ...prev, requesting: false }));
    }
  }, [load]);

  /** Promote an account to primary, then reload so the badges reflect it. */
  const setPrimaryAccount = useCallback(
    async (accountId: string) => {
      setState((prev) => ({ ...prev, mutatingAccountId: accountId }));
      try {
        await getPayoutUseCase().setPrimaryAccount(accountId);
        toastSuccess("Primary account updated.");
        await load();
      } catch (err) {
        toastError(err, "We couldn't change your primary account. Try again.");
      } finally {
        setState((prev) => ({ ...prev, mutatingAccountId: null }));
      }
    },
    [load],
  );

  /** Remove a linked account, then reload the list. */
  const removeAccount = useCallback(
    async (accountId: string) => {
      setState((prev) => ({ ...prev, mutatingAccountId: accountId }));
      try {
        await getPayoutUseCase().removeAccount(accountId);
        toastSuccess("Account removed.");
        await load();
      } catch (err) {
        toastError(err, "We couldn't remove that account. Try again.");
      } finally {
        setState((prev) => ({ ...prev, mutatingAccountId: null }));
      }
    },
    [load],
  );

  /**
   * Retire the primary account: promote `newPrimaryId` first, then remove
   * `oldPrimaryId`. Ordered so the host always has a primary they chose; if
   * the promotion fails nothing is removed, and if only the removal fails the
   * host is told the new primary stuck.
   */
  const replacePrimaryAndRemove = useCallback(
    async (newPrimaryId: string, oldPrimaryId: string) => {
      const name = (id: string) => {
        const a = state.accounts.find((acc) => acc.id === id);
        return a ? `${a.bankName} •••• ${a.last4}` : "That account";
      };
      setState((prev) => ({ ...prev, mutatingAccountId: oldPrimaryId }));
      try {
        try {
          await getPayoutUseCase().setPrimaryAccount(newPrimaryId);
        } catch {
          // Custom message, not the server's: the host needs to know nothing was removed.
          toastError(undefined, "We couldn't change your primary account, so nothing was removed. Try again.");
          return;
        }
        try {
          await getPayoutUseCase().removeAccount(oldPrimaryId);
          toastSuccess(`${name(newPrimaryId)} is now primary, and ${name(oldPrimaryId)} was removed.`);
        } catch {
          toastError(
            undefined,
            `${name(newPrimaryId)} is now primary, but we couldn't remove ${name(oldPrimaryId)}. Try removing it again.`,
          );
        }
        await load();
      } finally {
        setState((prev) => ({ ...prev, mutatingAccountId: null }));
      }
    },
    [load, state.accounts],
  );

  return {
    ...state,
    reload,
    requestPayout,
    setPrimaryAccount,
    removeAccount,
    replacePrimaryAndRemove,
  };
}
