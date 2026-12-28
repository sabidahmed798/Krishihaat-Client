import Link from "next/link"

import { AnalyticsStats } from "@/components/dashboard/analytics-stats"
import { STATUS_LABELS } from "@/components/dashboard/batches-table"
import { MonthlyBarsCard } from "@/components/dashboard/monthly-bars-card"
import { ORDER_STATUS_COLORS } from "@/components/dashboard/orders-by-status-card"
import { RevenueByCategoryCard } from "@/components/dashboard/revenue-by-category-card"
import { StatusBreakdownCard } from "@/components/dashboard/status-breakdown-card"
import { TopFarmerGroupsCard } from "@/components/dashboard/top-farmer-groups-card"
import { Button } from "@/components/ui/button"
import {
  fetchPlatformAnalytics,
  type BatchStatus,
} from "@/lib/admin-analytics"
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/order-types"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Platform analytics · KrishiHaat",
}

// Legend/bar order for orders: fills the two-column legend exactly like
// the buyer dashboard's card.
const ORDER_STATUS_ORDER: OrderStatus[] = [
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
  "failed",
]

// Batches read in the design's order too (Open first).
const BATCH_STATUS_ORDER: BatchStatus[] = [
  "open",
  "dispatched",
  "delivered",
  "cancelled",
]

// Same palette as the order bar, with Open taking orange's slot — the
// design's segments match the buyer card's colours exactly.
const BATCH_STATUS_COLORS: Record<BatchStatus, string> = {
  open: "var(--color-brand-orange)",
  dispatched: "#3d8bc9",
  delivered: "var(--color-brand-green)",
  cancelled: "var(--destructive)",
}

// Admin Overview: the Platform analytics screen — stat row, revenue
// charts, farmer-group podium and the two status splits, all rendered
// server-side from Mongo aggregations (lib/admin-analytics.ts).
export default async function AdminOverviewPage() {
  await requireRole("admin")

  let analytics: Awaited<ReturnType<typeof fetchPlatformAnalytics>> | null =
    null
  let loadError: string | null = null

  try {
    analytics = await fetchPlatformAnalytics()
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load analytics."
  }

  if (!analytics) {
    return (
      <div className="flex w-full flex-col gap-6">
        <div>
          <h1 className="font-serif text-[34px] leading-tight font-bold text-brand-ink">
            Platform analytics
          </h1>
          <p className="mt-1 text-[13px] text-brand-ink/60">
            Built from aggregation pipelines over users, batches and payments.
          </p>
        </div>

        <div
          role="alert"
          className="rounded-2xl border border-brand-teal/15 bg-white px-6 py-14 text-center"
        >
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t load the analytics.
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {loadError}
          </p>
          <Button
            render={<Link href="/dashboard/admin" />}
            className="mt-5 rounded-full"
          >
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    // Full-bleed brand cream inside the padded dashboard main — the
    // same treatment the operator and buyer Overview pages use.
    <div className="-mx-6 -my-8 flex min-h-[calc(100%+4rem)] flex-col gap-3.5 bg-brand-cream px-6 py-8">
      <header>
        <h1 className="font-serif text-[34px] leading-tight font-bold text-brand-ink">
          Platform analytics
        </h1>
        <p className="mt-1 text-[13px] text-brand-ink/60">
          Built from aggregation pipelines over users, batches and payments.
        </p>
      </header>

      <AnalyticsStats
        totalUsers={analytics.totalUsers}
        totalOperators={analytics.totalOperators}
        pendingOperators={analytics.pendingOperators}
        totalBatches={analytics.totalBatches}
        totalRevenue={analytics.totalRevenue}
      />

      <section className="grid gap-3.5 lg:grid-cols-[1.55fr_1fr]">
        <RevenueByCategoryCard data={analytics.revenueByCategory} />
        <TopFarmerGroupsCard groups={analytics.topGroups} />
      </section>

      <section className="grid gap-3.5 lg:grid-cols-[1.55fr_1fr]">
        <MonthlyBarsCard
          title="Monthly revenue"
          subtitle="Group by month over valid payments"
          data={analytics.monthly}
          highlightColor="var(--color-brand-gold)"
          emptyText="No valid payments yet."
        />

        <div className="flex flex-col gap-3.5">
          <StatusBreakdownCard
            title="Orders by status"
            entries={ORDER_STATUS_ORDER.map((status) => ({
              key: status,
              label: ORDER_STATUS_LABELS[status],
              count: analytics.orderStatusCounts[status],
              color: ORDER_STATUS_COLORS[status],
            }))}
            emptyText="No orders yet."
          />

          <StatusBreakdownCard
            title="Batches by status"
            entries={BATCH_STATUS_ORDER.map((status) => ({
              key: status,
              label: STATUS_LABELS[status],
              count: analytics.batchStatusCounts[status],
              color: BATCH_STATUS_COLORS[status],
            }))}
            emptyText="No batches yet."
          />
        </div>
      </section>
    </div>
  )
}
