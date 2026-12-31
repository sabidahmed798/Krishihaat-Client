// Skeleton for /success — mirrors the confirmation card (icon, title,
// detail rows, actions) between the site header and footer.
export default function SuccessLoading() {
  return (
    <div role="status" className="flex min-h-svh flex-col">
      <span className="sr-only">Loading…</span>

      <header
        aria-hidden="true"
        className="h-16 border-b border-border bg-background"
      />

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <section
          aria-hidden="true"
          className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center"
        >
          <div className="mx-auto h-14 w-14 animate-pulse rounded-full bg-muted" />
          <div className="mx-auto mt-5 h-7 w-56 animate-pulse rounded-lg bg-muted" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-muted" />

          <div className="mt-6 divide-y divide-border rounded-xl border border-border bg-muted/40 text-left">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                <div className="h-4 w-16 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <div className="h-10 w-32 animate-pulse rounded-full bg-muted" />
            <div className="h-10 w-44 animate-pulse rounded-full bg-muted" />
          </div>
        </section>
      </main>

      <div aria-hidden="true" className="h-48 bg-brand-ink" />
    </div>
  )
}
