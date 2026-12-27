import Link from "next/link"
import { Fraunces } from "next/font/google"

import { BatchesView } from "@/components/dashboard/batches-view"
import type {
  OperatorBatch,
  OperatorBatchStatus,
} from "@/components/dashboard/batches-table"
import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/operator-api"
import { requireRole } from "@/lib/session"
import { cn } from "cn"

export const metadata = {
  title: "My Batches · KrishiHaat",
}

// The page title uses a serif display face, scoped to this page only.
const displaySerif = Fraunces({ subsets: ["latin"], display: "swap" })

// Shape of one batch as the Express API returns it (batch.model.ts).
interface ApiBatch {
  _id: string
  title: string
  cropName: string
  image: string
  harvestDate: string
  totalKg: number
  availableKg: number
  pricePerKg: number
  status: OperatorBatchStatus
}

// "11 Jan 2027" — day, short month and year, as the design shows.
const formatHarvestDay = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

function toOperatorBatch(batch: ApiBatch): OperatorBatch {
  return {
    id: String(batch._id),
    name: batch.title,
    cropName: batch.cropName ?? "",
    image: batch.image ?? "",
    harvestDate: formatHarvestDay(batch.harvestDate),
    soldKg: Math.max(0, batch.totalKg - batch.availableKg),
    totalKg: batch.totalKg,
    pricePerKg: batch.pricePerKg,
    status: batch.status,
  }
}

export default async function MyBatchesPage() {
  await requireRole("operator")

  let batches: OperatorBatch[] = []
  let loadError: string | null = null

  try {
    const rows = await apiFetch<ApiBatch[]>("/batches/my-batches")
    batches = rows.map(toOperatorBatch)
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load your batches."
  }

  return (
    // Fills the main area (main has px-6 py-8) so the cream background runs
    // edge to edge instead of stopping at the content box.
    <div className="-mx-6 -my-8 min-h-[calc(100%_+_4rem)] bg-brand-cream px-6 py-8">
      <div className="flex w-full flex-col gap-6">
        <div>
          <h1
            className={cn(
              "text-4xl font-semibold tracking-tight text-brand-ink sm:text-5xl",
              displaySerif.className
            )}
          >
            My batches
          </h1>
          <p className="mt-2 text-base text-brand-moss">
            Edit open batches, move them forward, or cancel a failed harvest.
          </p>
        </div>

        {loadError ? (
          <div
            role="alert"
            className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-14 text-center"
          >
            <p className="text-sm font-medium text-foreground">
              We couldn&apos;t load your batches.
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              {loadError}
            </p>
            <Button
              render={<Link href="/dashboard/batches" />}
              className="mt-5 rounded-full"
            >
              Try again
            </Button>
          </div>
        ) : (
          <BatchesView batches={batches} />
        )}
      </div>
    </div>
  )
}
