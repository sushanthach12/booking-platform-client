import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import type { ReactNode } from "react";

interface InfoShellProps {
  /** Leading part of the headline. */
  title: string;
  /** Optional trailing word(s), set in a quieter tone to form a two-tone headline. */
  titleAccent?: string;
  /** Short standfirst paragraph under the headline. */
  intro?: string;
  /** "Last updated …" / "Effective …" line shown under the intro. */
  meta?: string;
  children: ReactNode;
}

/**
 * Shared page chrome for the static information pages (Help, Contact, Privacy,
 * Terms, How it works). Reuses the site Header/Footer and the homepage's
 * display typography so the pages feel native to Stayly.
 */
export function InfoShell({
  title,
  titleAccent,
  intro,
  meta,
  children,
}: InfoShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="bg-background-muted">
          <div className="mx-auto max-w-360 px-6 py-16 md:py-20 lg:px-12">
            <div className="max-w-3xl">
              <h1 className="mb-5 text-balance font-display text-[clamp(34px,4.5vw,56px)] font-medium leading-[1.06] tracking-[-0.025em] text-foreground">
                {title}
                {titleAccent ? (
                  <span className="text-muted-foreground"> {titleAccent}</span>
                ) : null}
              </h1>

              {intro ? (
                <p className="max-w-160 text-pretty text-base leading-relaxed text-foreground/75 sm:text-lg">
                  {intro}
                </p>
              ) : null}

              {meta ? (
                <p className="mt-6 text-sm text-muted-foreground">{meta}</p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="bg-background">
          <div className="mx-auto max-w-360 px-6 py-14 md:py-20 lg:px-12">
            {children}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
