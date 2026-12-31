// Skeleton for /register — same split layout as login, with the four
// registration fields in the form column.
export default function RegisterLoading() {
  return (
    <div role="status" className="grid min-h-svh lg:grid-cols-[2fr_3fr]">
      <span className="sr-only">Loading…</span>

      <section
        aria-hidden="true"
        className="flex flex-col justify-between bg-brand-teal p-8 text-white sm:p-12"
      >
        <div className="h-6 w-28 animate-pulse rounded bg-white/20" />

        <div className="py-16">
          <div className="h-10 w-full max-w-sm animate-pulse rounded-lg bg-white/20" />
          <div className="mt-2 h-10 w-3/4 max-w-sm animate-pulse rounded-lg bg-white/20" />
          <div className="mt-6 h-4 w-full max-w-sm animate-pulse rounded bg-white/20" />
        </div>

        <div className="h-3 w-44 animate-pulse rounded bg-white/20" />
      </section>

      <section
        aria-hidden="true"
        className="flex items-center justify-center bg-background px-6 py-16 sm:px-12"
      >
        <div className="w-full max-w-md">
          <div className="h-7 w-56 animate-pulse rounded-lg bg-muted" />

          <div className="mt-8 flex flex-col gap-4">
            <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
            <div className="h-10 w-full animate-pulse rounded-full bg-muted" />
          </div>

          <div className="mt-6 h-4 w-48 animate-pulse rounded bg-muted" />
        </div>
      </section>
    </div>
  )
}
