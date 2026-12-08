/** Loading placeholder that mirrors the month grid and the day panel. */
export function CalendarSkeleton() {
  return (
    <div
      className="grid animate-pulse grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_340px]"
      aria-hidden
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="h-7 w-40 rounded-lg bg-background-muted" />
          <div className="h-9 w-36 rounded-xl bg-background-muted" />
        </div>
        <div className="rounded-[22px] bg-background-muted p-1.5">
          <div className="h-7" />
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 42 }).map((_, i) => (
              <div key={i} className="min-h-16 rounded-[16px] bg-card sm:min-h-24" />
            ))}
          </div>
        </div>
      </div>
      <div className="h-80 rounded-[22px] bg-background-muted" />
    </div>
  );
}
