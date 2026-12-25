import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import { ArrowLeftIcon } from "lucide-react"

import { PreOrderCard } from "@/components/pre-order-card"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { BatchNotFoundError, fetchBatch, type Batch } from "@/lib/batches"

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

// Only shown when the batch is no longer open: an open batch matches the
// design exactly, with just the category chip.
const STATUS_STYLES: Record<
  Batch["status"],
  { label: string; className: string }
> = {
  open: {
    label: "Open for pre-orders",
    className: "bg-emerald-100 text-emerald-700",
  },
  dispatched: { label: "Dispatched", className: "bg-sky-100 text-sky-700" },
  delivered: {
    label: "Delivered",
    className: "bg-brand-green/15 text-brand-green",
  },
  cancelled: { label: "Cancelled", className: "bg-rose-100 text-rose-700" },
}

type BatchResult = { batch: Batch } | { notFound: true } | { error: string }

// The page body and generateMetadata both need the batch, so the request-time
// fetch is shared through React's cache for a single render.
const loadBatch = cache(async (id: string): Promise<BatchResult> => {
  try {
    return { batch: await fetchBatch(id) }
  } catch (error) {
    if (error instanceof BatchNotFoundError) return { notFound: true }
    return {
      error: error instanceof Error ? error.message : "Failed to load batch",
    }
  }
})

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const result = await loadBatch(id)

  if ("batch" in result) {
    return {
      title: `${result.batch.title} | KrishiHaat`,
      description: result.batch.description,
    }
  }

  return { title: "Harvest Batch | KrishiHaat" }
}

export default async function BatchDetailPage({ params }: PageProps) {
  const { id } = await params
  const result = await loadBatch(id)

  if ("notFound" in result) notFound()

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <Link
            href="/harvest-batches"
            className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to harvest batches
          </Link>

          {"error" in result ? (
            <BatchLoadError id={id} message={result.error} />
          ) : (
            <BatchDetails batch={result.batch} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

function BatchDetails({ batch }: { batch: Batch }) {
  const status = STATUS_STYLES[batch.status]
  // The bar tracks what is still buyable, matching the design: 1,240 of
  // 2,000 kg fills 62%.
  const availablePercent =
    batch.totalKg > 0
      ? Math.min(
          100,
          Math.round((batch.availableKg / batch.totalKg) * 100)
        )
      : 0

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      {/* Cover, summary and operator */}
      <div className="flex min-w-0 flex-col gap-5">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0f3f44_0%,#1f6b57_45%,#8ecf9a_100%)]">
          {batch.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- batch images are user-supplied URLs
            <img
              src={batch.image}
              alt={batch.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
          />
          <p className="absolute inset-x-0 bottom-0 p-5 text-xl font-bold text-white sm:text-2xl">
            {batch.cropName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 items-center rounded-full bg-brand-teal/10 px-3 text-xs font-medium text-brand-teal">
            {batch.category}
          </span>
          {batch.status !== "open" && (
            <span
              className={`inline-flex h-6 items-center rounded-full px-3 text-xs font-medium ${status.className}`}
            >
              {status.label}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {batch.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {batch.description}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="text-xs text-muted-foreground">District</dt>
            <dd className="mt-1 text-sm font-semibold text-foreground">
              {batch.district}
            </dd>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="text-xs text-muted-foreground">Harvest date</dt>
            <dd className="mt-1 text-sm font-semibold text-foreground">
              {formatDate(batch.harvestDate)}
            </dd>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="text-xs text-muted-foreground">Min order</dt>
            <dd className="mt-1 text-sm font-semibold text-foreground">
              {batch.minOrderKg.toLocaleString("en-US")} kg
            </dd>
          </div>
        </dl>

        <div>
          <p className="text-xs text-muted-foreground">
            {batch.availableKg.toLocaleString("en-US")} kg available of{" "}
            {batch.totalKg.toLocaleString("en-US")} kg
          </p>
          <div
            role="progressbar"
            aria-valuenow={availablePercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Harvest available"
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-brand-teal"
              style={{ width: `${availablePercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-semibold text-foreground">
            {batch.farmName}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Operator: {batch.operatorName} · {batch.district} · Verified farmer
            group
          </p>
        </div>
      </div>

      <PreOrderCard batch={batch} />
    </div>
  )
}

function BatchLoadError({ id, message }: { id: string; message: string }) {
  return (
    <div
      role="alert"
      className="mt-6 flex flex-col items-center gap-4 rounded-xl border border-border bg-card px-6 py-16 text-center"
    >
      <div>
        <p className="text-sm font-medium text-foreground">
          We couldn&apos;t load this harvest batch.
        </p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {message}. Make sure the API server is running, then try again.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          render={<a href={`/harvest-batches/${id}`} />}
          className="rounded-full"
        >
          Try again
        </Button>
        <Button
          render={<Link href="/harvest-batches" />}
          variant="outline"
          className="rounded-full"
        >
          Back to harvest batches
        </Button>
      </div>
    </div>
  )
}
