import Link from "next/link"

import { AllBatchesView } from "@/components/dashboard/all-batches-view"
import type {
  AdminBatch,
} from "@/components/dashboard/all-batches-table"
import type { OperatorBatchStatus } from "@/components/dashboard/batches-table"
import { Button } from "@/components/ui/button"
import { getDb } from "@/lib/mongodb"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "All Batches · KrishiHaat",
}

// Shape of one batch as the Express API writes it (batch.model.ts).
interface BatchDoc {
  title?: string
  cropName?: string
  farmName?: string
  harvestDate?: string
  totalKg?: number
  availableKg?: number
  status?: string
}

// "10 Jun" — zero-padded day and short month, as the design shows.
const formatHarvestDay = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  })

// Anything outside the API's enum falls back to "open".
function toStatus(value: unknown): OperatorBatchStatus {
  return value === "dispatched" ||
    value === "delivered" ||
    value === "cancelled"
    ? value
    : "open"
}

// Admin read of EVERY batch on the marketplace (any operator, any status).
// The public API only returns open batches, so this queries the collection
// directly — same pattern as Manage Users.
export default async function AllBatchesPage() {
  await requireRole("admin")

  let batches: AdminBatch[] = []
  let loadError: string | null = null

  try {
    const db = await getDb()
    const docs = await db
      .collection<BatchDoc>("batches")
      .find(
        {},
        {
          projection: {
            title: 1,
            cropName: 1,
            farmName: 1,
            harvestDate: 1,
            totalKg: 1,
            availableKg: 1,
            status: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .toArray()

    batches = docs.map((doc) => {
      const totalKg = Number(doc.totalKg ?? 0)
      const availableKg = Number(doc.availableKg ?? 0)
      const harvestDate = doc.harvestDate ? new Date(doc.harvestDate) : null

      return {
        id: String(doc._id),
        name: doc.title || "Untitled batch",
        operator: doc.farmName || "—",
        crop: doc.cropName || "—",
        harvestLabel:
          harvestDate && !Number.isNaN(harvestDate.getTime())
            ? formatHarvestDay(harvestDate.toISOString())
            : "TBC",
        soldKg: Math.max(0, totalKg - availableKg),
        totalKg,
        status: toStatus(doc.status),
      }
    })
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load batches."
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <h1 className="font-serif text-4xl font-bold tracking-tight text-brand-ink">
        All Batches
      </h1>

      {loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-14 text-center"
        >
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t load the batches.
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {loadError}
          </p>
          <Button
            render={<Link href="/dashboard/all-batches" />}
            className="mt-5 rounded-full"
          >
            Try again
          </Button>
        </div>
      ) : (
        <AllBatchesView batches={batches} />
      )}
    </div>
  )
}
