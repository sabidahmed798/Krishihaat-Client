// Shown while GET /api/batches/:id is in flight. Wraps the original
// content skeleton in the site chrome so the header/footer don't pop in.
export default function BatchDetailLoading() {
  return (
    <div role="status" className="flex min-h-svh flex-col">
      <span className="sr-only">Loading…</span>

      <header
        aria-hidden="true"
        className="h-16 border-b border-border bg-background"
      />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <div
            aria-hidden="true"
            className="h-4 w-40 animate-pulse rounded bg-muted"
          />

          <div
            aria-hidden="true"
            className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]"
          >
            <div className="flex min-w-0 flex-col gap-5">
              <div className="aspect-[16/9] animate-pulse rounded-2xl bg-muted" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
              <div>
                <div className="h-8 w-2/3 animate-pulse rounded-lg bg-muted" />
                <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted" />
                <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-muted" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <div
                    key={index}
                    className="h-16 animate-pulse rounded-xl bg-muted"
                  />
                ))}
              </div>
              <div className="h-20 animate-pulse rounded-xl bg-muted" />
            </div>

            <div className="h-[26rem] animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </main>

      <div aria-hidden="true" className="h-48 bg-brand-ink" />
    </div>
  )
}
