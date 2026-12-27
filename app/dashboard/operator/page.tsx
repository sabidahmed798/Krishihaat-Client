import Link from "next/link"

import type {
  OperatorBatch,
  OperatorBatchStatus,
} from "@/components/dashboard/batches-table"
import { OverviewBatchesTable } from "@/components/dashboard/overview-batches-table"
import { Card, CardContent } from "@/components/ui/card"
import { apiFetch } from "@/lib/operator-api"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Overview · KrishiHaat",
}

// Shape of one batch as the Express API returns it (batch.model.ts).
interface ApiBatch {
  _id: string
  title: string
  harvestDate: string
  totalKg: number
  availableKg: number
  pricePerKg: number
  status: OperatorBatchStatus
}

// "10 Jun" — day and short month, as the design shows.
const formatHarvest = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  })

const formatNumber = (value: number) => value.toLocaleString("en-US")

// Compact taka amounts: ৳4.2L (lakh) and ৳1.2Cr (crore), plain below a lakh.
const formatTaka = (value: number) => {
  if (value >= 1e7) return `৳${(value / 1e7).toFixed(1)}Cr`
  if (value >= 1e5) return `৳${(value / 1e5).toFixed(1)}L`
  return `৳${value.toLocaleString("en-US")}`
}

function toOverviewBatch(batch: ApiBatch): OperatorBatch {
  return {
    id: String(batch._id),
    name: batch.title,
    cropName: "",
    image: "",
    harvestDate: formatHarvest(batch.harvestDate),
    soldKg: Math.max(0, batch.totalKg - batch.availableKg),
    totalKg: batch.totalKg,
    pricePerKg: batch.pricePerKg,
    status: batch.status,
  }
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-3xl font-bold tracking-tight text-brand-ink">
          {value}
        </span>
      </CardContent>
    </Card>
  )
}

// Operator Overview: welcome line, verification banner, four stat cards and
// a compact My Batches table with the next status transition per row.
export default async function OperatorOverviewPage() {
  const session = await requireRole("operator")
  const { user } = session

  let batches: OperatorBatch[] = []
  let loadError: string | null = null

  try {
    const rows = await apiFetch<ApiBatch[]>("/batches/my-batches")
    batches = rows.map(toOverviewBatch)
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load your batches."
  }

  const openCount = batches.filter((batch) => batch.status === "open").length
  const kgSold = batches.reduce((sum, batch) => sum + batch.soldKg, 0)
  const revenue = batches.reduce(
    (sum, batch) => sum + batch.soldKg * batch.pricePerKg,
    0
  )
  const recent = batches.slice(0, 5)

  return (
    <div className="flex w-full flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Welcome, {user.farmName || user.name}
      </h1>

      {!user.isVerified && (
        <div
          role="status"
          className="rounded-xl bg-[#fdf3d3] px-5 py-4 text-sm font-medium text-[#8a6512]"
        >
          Your account is waiting for admin verification. You can create batches
          after you are verified.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total batches" value={formatNumber(batches.length)} />
        <StatCard label="Open batches" value={formatNumber(openCount)} />
        <StatCard label="Kg sold" value={formatNumber(kgSold)} />
        <StatCard label="Revenue (BDT)" value={formatTaka(revenue)} />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          My Batches
        </h2>

        {loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-[#e2e6d6] bg-card px-6 py-10 text-center"
          >
            <p className="text-sm font-medium text-foreground">
              We couldn&apos;t load your batches.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
          </div>
        ) : recent.length === 0 ? (
          <div className="rounded-xl border border-[#e2e6d6] bg-card px-6 py-10 text-center text-sm text-muted-foreground">
            No batches yet —{" "}
            <Link
              href="/dashboard/inventory"
              className="font-medium text-brand-teal underline-offset-4 hover:underline"
            >
              add your first batch
            </Link>
            .
          </div>
        ) : (
          <OverviewBatchesTable batches={recent} />
        )}
      </section>
    </div>
  )
}
