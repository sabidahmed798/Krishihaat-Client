// Generic content skeleton for every /dashboard route — the layout has
// already rendered the sidebar around it, so this only covers the main
// area: page title, stat row and two content cards.
export default function DashboardLoading() {
  return (
    <div role="status" className="flex w-full flex-col gap-6">
      <span className="sr-only">Loading…</span>

      <div aria-hidden="true">
        <div className="h-9 w-72 animate-pulse rounded-lg bg-muted" />
        <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
      </div>

      <div
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>

      <div aria-hidden="true" className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="h-64 animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>
    </div>
  )
}
