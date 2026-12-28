"use client"

import * as React from "react"
import Link from "next/link"
import { RotateCwIcon } from "lucide-react"

import { categoryColor } from "@/components/dashboard/category-colors"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { fetchBatches, type Batch } from "@/lib/batches"

const LATEST_COUNT = 6

// The settled result of the last fetch, tagged with the nonce it belongs
// to (same pattern as BatchBrowser), so loading and error are derived.
interface FetchState {
  key: string
  batches: Batch[] | null
  error: string | null
}

// "10 Jun" — the meta line only needs the day and month.
function formatHarvest(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""

  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
}

function CardsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: LATEST_COUNT }, (_, index) => (
        <div
          key={index}
          className="h-[24rem] animate-pulse rounded-xl bg-muted"
        />
      ))}
    </div>
  )
}

// One open batch, per the homepage design: gradient (or photo) header with
// the crop name over it, category chip, title, meta, price row and CTA.
function OpenBatchCard({ batch }: { batch: Batch }) {
  const color = categoryColor(batch.category)
  const harvest = formatHarvest(batch.harvestDate)
  const soldOut = batch.availableKg <= 0

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative aspect-[16/10] overflow-hidden bg-[linear-gradient(135deg,#0f3f44_0%,#1f6b57_45%,#8ecf9a_100%)]">
        {batch.image && (
          // eslint-disable-next-line @next/next/no-img-element -- batch images are user-supplied URLs
          <img
            src={batch.image}
            alt={batch.title}
            loading="lazy"
            onError={(event) => {
              // A dead URL falls back to the gradient behind it.
              event.currentTarget.style.display = "none"
            }}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}

        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-4 pt-10 pb-3 text-base font-semibold text-white">
          {batch.cropName}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <span
          className="w-fit rounded-full px-2.5 py-1 text-xs font-medium"
          style={{
            backgroundColor: `color-mix(in srgb, ${color} 15%, white)`,
            color,
          }}
        >
          {batch.category}
        </span>

        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {batch.title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {batch.district}
            {harvest && ` · Harvest ${harvest}`}
          </p>
        </div>

        <div className="mt-auto flex items-baseline justify-between gap-2">
          <span className="text-lg font-bold text-foreground">
            ৳{batch.pricePerKg.toLocaleString("en-US")}
            <span className="text-sm font-normal text-muted-foreground">
              /kg
            </span>
          </span>
          <span
            className={
              soldOut
                ? "text-xs font-medium text-brand-orange"
                : "text-xs text-muted-foreground"
            }
          >
            {soldOut
              ? "Sold out"
              : `${batch.availableKg.toLocaleString("en-US")} kg left`}
          </span>
        </div>

        <Button
          render={<Link href={`/harvest-batches/${batch._id}`} />}
          className="h-10 w-full rounded-full bg-brand-teal px-4 font-semibold text-white hover:bg-brand-teal/90"
        >
          View Details
        </Button>
      </div>
    </div>
  )
}

// Homepage section: the six newest open harvest batches.
export function OpenHarvestBatches() {
  const [state, setState] = React.useState<FetchState | null>(null)
  const [nonce, setNonce] = React.useState(0)

  const key = String(nonce)

  React.useEffect(() => {
    const controller = new AbortController()
    let cancelled = false

    // The API's default order is createdAt desc, so page 1 with limit=6
    // is the backend's six newest open batches.
    fetchBatches({ page: 1, limit: LATEST_COUNT }, controller.signal)
      .then((result) => {
        if (!cancelled) {
          setState({
            key,
            // Belt and braces: never show more than six even if the API
            // ignores the limit.
            batches: result.batches.slice(0, LATEST_COUNT),
            error: null,
          })
        }
      })
      .catch((caught: unknown) => {
        if (cancelled) return
        if (caught instanceof DOMException && caught.name === "AbortError") {
          return
        }
        setState({
          key,
          batches: null,
          error:
            caught instanceof Error ? caught.message : "Failed to load batches",
        })
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [key])

  const isCurrent = state?.key === key
  const batches = isCurrent ? (state?.batches ?? null) : null
  const error = isCurrent ? (state?.error ?? null) : null
  const isLoading = !isCurrent

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Open Harvest Batches
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Latest harvests you can pre-order right now.
          </p>
        </Reveal>

        <div aria-busy={isLoading} className="mt-10">
          {error ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center"
            >
              <p className="text-sm font-medium text-foreground">{error}</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                We could not load the open harvest batches. Make sure the API
                server is running, then try again.
              </p>
              <Button
                variant="outline"
                onClick={() => setNonce((value) => value + 1)}
                className="rounded-full"
              >
                <RotateCwIcon aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : batches === null && isLoading ? (
            <CardsSkeleton />
          ) : batches && batches.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch, index) => (
                <Reveal key={batch._id} delay={Math.min(index, 5) * 80}>
                  <OpenBatchCard batch={batch} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center">
              <div>
                <p className="text-sm font-medium text-foreground">
                  No open harvest batches yet
                </p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  New batches appear here as soon as a farmer group lists one.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
