"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useEffect, useRef, useState } from "react";

/** Google renders its button in an iframe at a fixed pixel width within this range. */
const GOOGLE_MIN_WIDTH = 200;
const GOOGLE_MAX_WIDTH = 400;

const LABELS = {
  continue_with: "Continue with Google",
  signup_with: "Sign up with Google",
} as const;

interface GoogleButtonProps {
  /** Button label variant from Google Identity Services. */
  text: keyof typeof LABELS;
  /** Receives the Google ID token credential. */
  onCredential: (credential: string) => void;
  /** Called when Google reports a failure or returns no credential. */
  onError: () => void;
}

/** Google "G" mark, drawn per Google's sign-in branding colours. */
function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-4.5 shrink-0">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

/**
 * Google sign-in button in the site's own type and shape. Google's button is
 * an iframe we can't restyle, so we draw our own face and lay the real
 * (transparent) Google button exactly over it: clicks and keyboard focus still
 * go to Google, which keeps the ID-token flow intact. Hover and focus styles
 * hang off the wrapper, since pointer and focus land inside the iframe.
 */
export function GoogleButton({ text, onCredential, onError }: GoogleButtonProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const observer = new ResizeObserver(([entry]) => {
      const measured = Math.floor(entry.contentRect.width);
      setWidth(
        Math.max(GOOGLE_MIN_WIDTH, Math.min(GOOGLE_MAX_WIDTH, measured)),
      );
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={slotRef}
      className="relative h-10 w-full overflow-hidden rounded-md border border-input bg-background transition-colors hover:bg-muted focus-within:ring-2 focus-within:ring-ring/40"
    >
      <div
        aria-hidden
        className="pointer-events-none flex h-full items-center justify-center gap-2.5 text-sm font-medium text-foreground"
      >
        <GoogleMark />
        {LABELS[text]}
      </div>

      {width > 0 && (
        <div className="absolute inset-0 flex justify-center opacity-0">
          <GoogleLogin
            key={width}
            onSuccess={({ credential }) =>
              credential ? onCredential(credential) : onError()
            }
            onError={onError}
            text={text}
            size="large"
            width={width}
          />
        </div>
      )}
    </div>
  );
}
