// Skeleton for /checkout/canceled — mirrors the explanation card
// (title, copy, two actions) between the site header and footer.
export default function CheckoutCanceledLoading() {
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
          <div className="h-7 w-64 animate-pulse rounded-lg bg-muted" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-muted" />

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <div className="h-10 w-32 animate-pulse rounded-full bg-muted" />
            <div className="h-10 w-40 animate-pulse rounded-full bg-muted" />
          </div>
        </section>
      </main>

      <div aria-hidden="true" className="h-48 bg-brand-ink" />
    </div>
  )
}
