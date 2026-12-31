import { LoaderCircle } from "lucide-react"

// Instant loading state for any route that doesn't define its own
// loading.tsx — shown under the root layout while the page streams in.
export default function RootLoading() {
  return (
    <div
      role="status"
      className="flex min-h-svh flex-col items-center justify-center gap-3"
    >
      <LoaderCircle
        aria-hidden="true"
        className="size-8 animate-spin text-brand-teal"
      />
      <p className="text-sm font-medium text-foreground">Loading…</p>
    </div>
  )
}
