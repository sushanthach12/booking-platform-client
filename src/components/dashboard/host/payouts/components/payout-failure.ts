import type { IPayout } from "@/domain/interfaces";

/** Host-facing explanation of a failed payout. */
export interface PayoutFailureInfo {
  message: string;
  /** True when the host should check or replace the destination account. */
  accountProblem: boolean;
}

/** Cashfree codes that mean the destination account itself is the problem. */
const ACCOUNT_CODES: Record<string, string> = {
  INVALID_BENE_ACCOUNT_OR_IFSC: "The bank couldn't find this account number and IFSC.",
  INVALID_BENE_VPA: "This UPI ID couldn't be found.",
  BENE_NOT_EXIST: "The bank couldn't find this account.",
  BENE_BANK_DECLINED: "Your bank declined the transfer.",
  RETURNED_FROM_BENEFICIARY: "Your bank sent the money back.",
  NRE_ACCOUNT_FAIL: "NRE accounts can't receive payouts.",
  BENE_BLACKLISTED: "This account can't receive payouts.",
};

/** Codes for transient or platform-side problems: nothing for the host to fix. */
const TRANSIENT_CODES = [
  "NPCI_UNAVAILABLE",
  "DEST_LIMIT_REACHED",
  "SOURCE_LIMIT_REACHED",
  "TRANSFER_LIMIT_BREACH",
  "VELOCITY_CHECK_FAILED",
  "INSUFFICIENT_BALANCE",
  "MANUALLY_REJECTED",
  "PAYOUT_INTERNAL_ERROR",
];

const TRANSIENT_MESSAGE = "The transfer didn't go through on our side. You can pay out again.";

/**
 * Maps a failed payout's Cashfree code to plain language. The backend stores
 * the code in `cashfreeStatus` and repeats it at the start of `failureReason`,
 * so both are checked. Unknown codes fall back to a neutral message.
 */
export function describePayoutFailure(payout: IPayout): PayoutFailureInfo {
  const haystack = `${payout.cashfreeStatus ?? ""} ${payout.failureReason ?? ""}`.toUpperCase();

  for (const [code, message] of Object.entries(ACCOUNT_CODES)) {
    if (haystack.includes(code)) return { message, accountProblem: true };
  }
  if (haystack.includes("INVALID_BENE") || haystack.includes("NO VERIFIED BENEFICIARY")) {
    return { message: "We couldn't send money to this account.", accountProblem: true };
  }
  if (TRANSIENT_CODES.some((code) => haystack.includes(code))) {
    return { message: TRANSIENT_MESSAGE, accountProblem: false };
  }
  return { message: "The transfer didn't go through.", accountProblem: false };
}
