// Skeleton for the harvest list — mirrors BatchBrowserFallback (title
// block plus six cards) inside the site chrome it loads behind.
export default function HarvestBatchesLoading() {
  return (
    <div role="status" className="flex min-h-svh flex-col">
      <span className="sr-only">Loading…</span>

      <header
        aria-hidden="true"
        className="h-16 border-b border-border bg-background"
      />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
          <div aria-hidden="true" className="max-w-2xl">
            <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
            <div className="mt-4 h-4 w-full animate-pulse rounded-lg bg-muted" />
            <div className="mt-2 h-4 w-2/3 animate-pulse rounded-lg bg-muted" />
          </div>

          <div
            aria-hidden="true"
            className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="h-[24rem] animate-pulse rounded-xl bg-muted"
              />
            ))}
          </div>
        </div>
      </main>

      <div aria-hidden="true" className="h-48 bg-brand-ink" />
    </div>
  )
}
