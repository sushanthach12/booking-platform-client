"use client";

/** 60 → "1:00", 58 → "0:58". */
function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface OtpActionsRowProps {
  /** Seconds left before another code can be sent; 0 when it can. */
  cooldown: number;
  isResending: boolean;
  isVerifying: boolean;
  onBack: () => void;
  onResend: () => void;
}

/** "Use a different email" and the resend countdown / button under the OTP. */
export function OtpActionsRow({
  cooldown,
  isResending,
  isVerifying,
  onBack,
  onResend,
}: OtpActionsRowProps) {
  return (
    <div className="flex items-center justify-between text-sm">
      <button
        type="button"
        onClick={onBack}
        disabled={isVerifying}
        className="text-muted-foreground hover:text-foreground hover:underline"
      >
        Use a different email
      </button>
      {cooldown > 0 ? (
        <span className="tabular-nums text-muted-foreground">
          Resend code in {formatCountdown(cooldown)}
        </span>
      ) : (
        <button
          type="button"
          onClick={onResend}
          disabled={isResending}
          className="font-medium text-primary hover:underline disabled:opacity-50"
        >
          {isResending ? "Sending…" : "Resend code"}
        </button>
      )}
    </div>
  );
}
