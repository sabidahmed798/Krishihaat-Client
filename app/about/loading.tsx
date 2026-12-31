// Skeleton for /about — mirrors AboutSection (heading, intro, three
// pillar cards) plus the site header/footer so nothing jumps on arrival.
export default function AboutLoading() {
  return (
    <div role="status" className="flex min-h-svh flex-col">
      <span className="sr-only">Loading…</span>

      <header
        aria-hidden="true"
        className="h-16 border-b border-border bg-background"
      />

      <main className="flex-1">
        <section className="bg-muted">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="h-9 w-3/4 max-w-2xl animate-pulse rounded-lg bg-card" />
            <div className="mt-5 h-4 w-full max-w-2xl animate-pulse rounded bg-card" />
            <div className="mt-3 h-4 w-5/6 max-w-xl animate-pulse rounded bg-card" />

            <div aria-hidden="true" className="mt-10 grid gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                  <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted" />
                  <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-muted" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <div aria-hidden="true" className="h-48 bg-brand-ink" />
    </div>
  )
}
