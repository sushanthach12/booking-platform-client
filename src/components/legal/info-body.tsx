import type { ReactNode } from "react";

export interface TocItem {
  /** Anchor id of the target section/group. */
  id: string;
  /** Link label shown in the sidebar. */
  label: string;
}

interface InfoBodyProps {
  /** Sidebar navigation entries. */
  toc: TocItem[];
  children: ReactNode;
}

/**
 * Two-column reading layout for the legal/help pages: a sticky "On this page"
 * table of contents on the left and the content filling the rest of the width.
 */
export function InfoBody({ toc, children }: InfoBodyProps) {
  return (
    <div className="grid gap-10 lg:grid-cols-[230px_1fr] lg:gap-16">
      <aside className="hidden lg:block">
        <div className="sticky top-28">
          <p className="mb-3 px-3 text-sm font-medium text-foreground">
            On this page
          </p>
          <nav aria-label="On this page" className="flex flex-col gap-0.5">
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
