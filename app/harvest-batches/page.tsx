import type { Metadata } from "next"
import { Suspense } from "react"

import { BatchBrowser } from "@/components/batch-browser"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Harvest Batches | KrishiHaat",
  description:
    "Browse, search, filter and pre-order open harvest batches from verified farmer groups across Bangladesh.",
}

// Shown while the client reads the URL search params and fetches page 1.
function BatchBrowserFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="mt-4 h-4 w-full animate-pulse rounded-lg bg-muted" />
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded-lg bg-muted" />
      </header>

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
  )
}

export default function HarvestBatchesPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* useSearchParams needs a Suspense boundary for prerendering. */}
        <Suspense fallback={<BatchBrowserFallback />}>
          <BatchBrowser />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  )
}
