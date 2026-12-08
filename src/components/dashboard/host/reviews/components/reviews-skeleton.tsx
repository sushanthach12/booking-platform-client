/** Loading placeholder mirroring the reviews two-column layout. */
export function ReviewsSkeleton() {
  return (
    <div
      className="grid animate-pulse grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[300px_minmax(0,1fr)]"
      aria-hidden
    >
      <div className="h-80 rounded-[22px] bg-background-muted" />
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 rounded-[22px] bg-background-muted" />
        ))}
      </div>
    </div>
  );
}
