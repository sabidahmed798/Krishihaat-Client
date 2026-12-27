import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ActiveOrdersCard } from "@/components/dashboard/active-orders-card"
import { AiAssistantCta } from "@/components/dashboard/ai-assistant-cta"
import { categoryColor } from "@/components/dashboard/category-colors"
import { DonutCard } from "@/components/dashboard/donut-card"
import { MonthlyBarsCard } from "@/components/dashboard/monthly-bars-card"
import { MostBoughtCropsCard } from "@/components/dashboard/most-bought-crops-card"
import { NextHarvestBanner } from "@/components/dashboard/next-harvest-banner"
import { OrdersByStatusCard } from "@/components/dashboard/orders-by-status-card"
import { UserStats } from "@/components/dashboard/user-stats"
import type { Order } from "@/lib/order-types"
import { fetchUserOrders } from "@/lib/orders"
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

// "17 Dec 2026"
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

// Buyer Overview: greeting, four stat cards, the next-harvest countdown,
// spending charts, the status split, incoming orders and the closing CTA.
export default async function UserDashboardPage() {
  const session = await requireRole("user")
  const { user } = session

  let orders: Order[] = []
  let loadError: string | null = null

  try {
    orders = await fetchUserOrders(user.id)
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load your dashboard."
  }

  // Money and kilos only count orders whose payment actually landed;
  // refunds pending and failed checkouts are excluded.
  const paid = orders.filter((order) => order.payment === "paid")
  const active = orders.filter(
    (order) => order.status === "confirmed" || order.status === "dispatched"
  )

  const kgPurchased = paid.reduce((sum, order) => sum + order.quantityKg, 0)
  const spent = paid.reduce((sum, order) => sum + order.totalTaka, 0)

  // Last 6 calendar months, current month last (and highlighted).
  const now = new Date()
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1)

    return {
      label: MONTH_LABELS[date.getMonth()],
      year: date.getFullYear(),
      month: date.getMonth(),
      total: 0,
      current: index === 5,
    }
  })

  const monthIndex = new Map(
    monthly.map((entry, index) => [`${entry.year}-${entry.month}`, index])
  )

  for (const order of paid) {
    const date = new Date(order.createdAt)
    const index = monthIndex.get(`${date.getFullYear()}-${date.getMonth()}`)

    if (index !== undefined) monthly[index].total += order.totalTaka
  }

  // Spending split by crop category, biggest first, coloured to match the
  // most-bought list below.
  const categoryTotals = new Map<string, { amount: number; category?: string }>()

  for (const order of paid) {
    const name = order.category ?? "Other crops"
    const entry = categoryTotals.get(name)

    if (entry) entry.amount += order.totalTaka
    else categoryTotals.set(name, { amount: order.totalTaka, category: order.category })
  }

  const spendingByCategory = [...categoryTotals]
    .map(([name, entry]) => ({
      name,
      amount: entry.amount,
      color: categoryColor(entry.category),
    }))
    .sort((a, b) => b.amount - a.amount)

  // Kilos per crop from paid orders, top five.
  const cropKg = new Map<string, { kg: number; category?: string }>()

  for (const order of paid) {
    const name = order.cropName ?? order.batchTitle
    const entry = cropKg.get(name)

    if (entry) entry.kg += order.quantityKg
    else cropKg.set(name, { kg: order.quantityKg, category: order.category })
  }

  const mostBought = [...cropKg]
    .map(([name, entry]) => ({
      name,
      kg: entry.kg,
      color: categoryColor(entry.category),
    }))
    .sort((a, b) => b.kg - a.kg)
    .slice(0, 5)

  // The soonest harvest among orders still on their way to the buyer.
  const withHarvest = active
    .filter((order) => Boolean(order.harvestDate))
    .sort((a, b) => a.harvestDate!.localeCompare(b.harvestDate!))

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime()

  const nextHarvest = withHarvest.find(
    (order) => new Date(order.harvestDate!).getTime() >= startOfToday
  ) ?? withHarvest[0]

  const daysToGo = nextHarvest
    ? Math.max(
        0,
        Math.ceil(
          (new Date(nextHarvest.harvestDate!).getTime() - startOfToday) /
            86_400_000
        )
      )
    : 0

  const name = (user.name || "there").trim()
  const firstName = name.split(/\s+/)[0]

  return (
    // Full-bleed brand cream inside the padded dashboard main (same bg the
    // operator Overview and My Batches use).
    <div className="-mx-6 -my-8 flex min-h-[calc(100%+4rem)] flex-col gap-3.5 bg-brand-cream px-6 py-8">
      <header className="mb-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-[34px] leading-tight font-bold text-brand-ink">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1 text-[13px] text-brand-ink/60">
            Your pre-orders, spending and upcoming harvests.
          </p>
        </div>

        <Button
          render={<Link href="/harvest-batches" />}
          className="h-9 shrink-0 rounded-full bg-brand-forest px-5 text-white hover:bg-brand-forest-soft"
        >
          Browse harvests
        </Button>
      </header>

      {loadError ? (
        <div className="rounded-2xl border border-brand-teal/15 bg-white px-6 py-12 text-center">
          <p className="font-serif text-lg font-semibold text-brand-ink">
            We couldn&apos;t load your dashboard.
          </p>
          <p className="mt-1.5 text-sm text-brand-ink/60">{loadError}</p>
        </div>
      ) : (
        <>
          <UserStats
            totalOrders={orders.length}
            activeOrders={active.length}
            kgPurchased={kgPurchased}
            spent={spent}
          />

          {nextHarvest && (
            <NextHarvestBanner
              title={nextHarvest.batchTitle}
              farmName={nextHarvest.farmName}
              quantityKg={nextHarvest.quantityKg}
              harvestLabel={formatDate(nextHarvest.harvestDate!)}
              image={nextHarvest.image}
              daysToGo={daysToGo}
            />
          )}

          <section className="grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
            <MonthlyBarsCard
              title="Monthly spending"
              subtitle="Paid pre-orders over the last 6 months. This month is in yellow."
              data={monthly}
              highlightColor="var(--color-brand-gold)"
            />
            <DonutCard
              title="Spending by category"
              subtitle="Hover or tap a slice to see the amount"
              slices={spendingByCategory}
              total={spent}
              centerCaption="from paid orders"
              defaultTop
            />
          </section>

          <section className="grid gap-3.5 lg:grid-cols-[1fr_1.35fr]">
            <div className="flex flex-col gap-3.5">
              <OrdersByStatusCard orders={orders} />
              <MostBoughtCropsCard rows={mostBought} />
            </div>
            <ActiveOrdersCard orders={orders} />
          </section>

          <AiAssistantCta />
        </>
      )}
    </div>
  )
}
