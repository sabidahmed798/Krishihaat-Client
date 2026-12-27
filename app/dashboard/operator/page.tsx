import { KgSoldCard } from "@/components/dashboard/kg-sold-card"
import { MonthlyBarsCard } from "@/components/dashboard/monthly-bars-card"
import { OpenBatchesCard } from "@/components/dashboard/open-batches-card"
import { OverviewStats } from "@/components/dashboard/overview-stats"
import { DonutCard } from "@/components/dashboard/donut-card"
import { apiFetch } from "@/lib/operator-api"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Overview · KrishiHaat",
}

// "Sept" rather than "Sep", matching the design's axis labels.
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
] as const

// Shape of one batch as the Express API returns it (batch.model.ts).
interface ApiBatch {
  _id: string
  title: string
  cropName: string
  harvestDate: string
  totalKg: number
  availableKg: number
  pricePerKg: number
  status: "open" | "dispatched" | "delivered" | "cancelled"
}

// One pre-order (order.model.ts) — only the fields the charts read.
interface ApiOrder {
  _id: string
  cropName: string
  totalAmount: number
  paymentStatus: string
  createdAt: string
}

interface BatchOrdersResult {
  orders: ApiOrder[]
}

// "31 Jan 2027" for the open-batch tiles.
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

// Operator Overview: welcome line, verification banner, four stat cards,
// revenue charts and the booking-progress panels.
export default async function OperatorOverviewPage() {
  const session = await requireRole("operator")
  const { user } = session

  let batches: ApiBatch[] = []
  let orders: ApiOrder[] = []
  let loadError: string | null = null

  try {
    batches = await apiFetch<ApiBatch[]>("/batches/my-batches")

    // Revenue is paid orders across all of this operator's batches, so each
    // batch's order list is pulled in parallel; one failed batch is skipped
    // rather than blanking the whole dashboard.
    const results = await Promise.all(
      batches.map((batch) =>
        apiFetch<BatchOrdersResult>(
          `/batches/${encodeURIComponent(batch._id)}/orders`
        ).catch(() => null)
      )
    )

    orders = results.flatMap((result) => result?.orders ?? [])
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : "Failed to load your dashboard."
  }

  const openBatches = batches.filter((batch) => batch.status === "open")
  const kgSold = batches.reduce(
    (sum, batch) => sum + Math.max(0, batch.totalKg - batch.availableKg),
    0
  )

  // Revenue counts valid payments only: refunds pending and unpaid orders
  // are excluded, matching the card's caption.
  const paidOrders = orders.filter((order) => order.paymentStatus === "paid")
  const totalRevenue = paidOrders.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  )

  // Last 8 calendar months, current month last (and highlighted).
  const now = new Date()
  const monthly = Array.from({ length: 8 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 7 + index, 1)

    return {
      label: MONTH_LABELS[date.getMonth()],
      year: date.getFullYear(),
      month: date.getMonth(),
      total: 0,
      current: index === 7,
    }
  })

  const monthIndex = new Map(
    monthly.map((entry, index) => [`${entry.year}-${entry.month}`, index])
  )

  for (const order of paidOrders) {
    const date = new Date(order.createdAt)
    const index = monthIndex.get(`${date.getFullYear()}-${date.getMonth()}`)

    if (index !== undefined) monthly[index].total += order.totalAmount
  }

  const cropTotals = new Map<string, number>()

  for (const order of paidOrders) {
    const cropName = order.cropName?.trim() || "Other crops"
    cropTotals.set(cropName, (cropTotals.get(cropName) ?? 0) + order.totalAmount)
  }

  const crops = [...cropTotals]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)

  const kgSoldRows = batches
    .map((batch) => ({
      id: String(batch._id),
      title: batch.title,
      soldKg: Math.max(0, batch.totalKg - batch.availableKg),
      soldOut: batch.availableKg === 0,
    }))
    .filter((row) => row.soldKg > 0)
    .sort((a, b) => b.soldKg - a.soldKg)
    .slice(0, 3)

  // The design shows a 2×2 preview; the full list lives on My Batches.
  const openTiles = openBatches.slice(0, 4).map((batch) => {
    const bookedKg = Math.max(0, batch.totalKg - batch.availableKg)

    return {
      id: String(batch._id),
      title: batch.title,
      harvestLabel: formatDate(batch.harvestDate),
      pricePerKg: batch.pricePerKg,
      totalKg: batch.totalKg,
      bookedKg,
      leftKg: batch.availableKg,
      soldOut: batch.availableKg === 0,
    }
  })

  const name = (user.name || user.farmName || "there").trim()
  const firstName = name.split(/\s+/)[0]

  return (
    // Full-bleed brand cream inside the padded dashboard main (same bg the
    // My Batches page uses).
    <div className="-mx-6 -my-8 flex min-h-[calc(100%+4rem)] flex-col gap-3.5 bg-brand-cream px-6 py-8">
      <header className="mb-3">
        <h1 className="font-serif text-[34px] leading-tight font-bold text-brand-ink">
          Welcome, {firstName}
        </h1>
        {user.farmName && (
          <p className="mt-1 text-[13px] text-brand-ink/60">{user.farmName}</p>
        )}
      </header>

      {!user.isVerified && (
        <div
          role="status"
          className="rounded-xl bg-[#fdf3d3] px-5 py-4 text-sm font-medium text-[#8a6512]"
        >
          Your account is waiting for admin verification. You can create batches
          after you are verified.
        </div>
      )}

      {loadError ? (
        <div className="rounded-2xl border border-brand-teal/15 bg-white px-6 py-12 text-center">
          <p className="font-serif text-lg font-semibold text-brand-ink">
            We couldn&apos;t load your dashboard.
          </p>
          <p className="mt-1.5 text-sm text-brand-ink/60">{loadError}</p>
        </div>
      ) : (
        <>
          <OverviewStats
            totalBatches={batches.length}
            openBatches={openBatches.length}
            kgSold={kgSold}
            revenue={totalRevenue}
          />

          <section className="grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
            <MonthlyBarsCard
              title="Monthly revenue"
              subtitle="Paid orders on your batches, last 8 months"
              data={monthly}
            />
            <DonutCard
              title="Revenue by crop"
              subtitle="Hover or tap a slice to see the amount"
              slices={crops}
              total={totalRevenue}
              centerCaption="from paid orders"
            />
          </section>

          <section className="grid gap-3.5 lg:grid-cols-[1fr_1.55fr]">
            <KgSoldCard rows={kgSoldRows} />
            <OpenBatchesCard tiles={openTiles} />
          </section>
        </>
      )}
    </div>
  )
}
