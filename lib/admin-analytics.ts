import "server-only"

import type { MonthlyBucket } from "@/components/dashboard/monthly-bars-card"
import type { Batch } from "@/lib/batches"
import { getDb } from "@/lib/mongodb"
import type { OrderStatus } from "@/lib/order-types"

// Platform analytics for the admin Overview. Every number comes from a
// Mongo aggregation over `user`, `batches` and `orders` — the same
// collections the Express order/batch flow writes — so the page agrees
// with the operator dashboard's revenue and shows the design's May–Dec
// curve. (Stripe's checkout sessions are a separate, newer flow and are
// deliberately not mixed in here.)

export type BatchStatus = Batch["status"]

export interface PlatformAnalytics {
  totalUsers: number
  totalOperators: number
  pendingOperators: number
  totalBatches: number
  /** Sum of every order whose payment landed (paymentStatus "paid"). */
  totalRevenue: number
  revenueByCategory: { name: string; total: number }[]
  topGroups: { name: string; total: number }[]
  /** Last 8 calendar months, current month last (and highlighted). */
  monthly: MonthlyBucket[]
  orderStatusCounts: Record<OrderStatus, number>
  batchStatusCounts: Record<BatchStatus, number>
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

interface RoleRow {
  _id: { role?: string; verified?: boolean }
  n: number
}

interface StatusRow {
  _id: string | null
  n: number
}

interface SumRow {
  _id: unknown
  sum: number
}

interface MonthRow {
  _id: { y: number; m: number }
  sum: number
}

interface OrderDoc {
  status?: string
  paymentStatus?: string
  batchId?: unknown
}

interface BatchDoc {
  _id?: unknown
  status?: string
}

// Same derivation lib/orders.ts applies to Stripe sessions: money that
// did not land reads as failed, an order cancelled on its own stays
// cancelled, otherwise the batch decides the visible status.
function deriveOrderStatus(order: OrderDoc, batchStatus?: string): OrderStatus {
  if (order.paymentStatus !== "paid" || order.status === "failed") {
    return "failed"
  }
  if (order.status === "cancelled") return "cancelled"

  if (
    batchStatus === "dispatched" ||
    batchStatus === "delivered" ||
    batchStatus === "cancelled"
  ) {
    return batchStatus
  }

  // Batch gone (or still open): trust the order's own cascaded status.
  if (order.status === "dispatched" || order.status === "delivered") {
    return order.status
  }

  return "confirmed"
}

export async function fetchPlatformAnalytics(): Promise<PlatformAnalytics> {
  const db = await getDb()

  const [
    roleRows,
    batchStatusRows,
    revenueRows,
    categoryRows,
    groupRows,
    monthRows,
    orderDocs,
    batchDocs,
  ] = await Promise.all([
    // Role × verified in one pass, so the pending-operator caption falls
    // out of the same group as the totals.
    db
      .collection("user")
      .aggregate([
        {
          $group: {
            _id: {
              role: "$role",
              verified: { $eq: ["$isVerified", true] },
            },
            n: { $sum: 1 },
          },
        },
      ])
      .toArray() as Promise<RoleRow[]>,

    db
      .collection("batches")
      .aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }])
      .toArray() as Promise<StatusRow[]>,

    db
      .collection("orders")
      .aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, sum: { $sum: "$totalAmount" } } },
      ])
      .toArray() as Promise<SumRow[]>,

    // Orders → their batch → the category that batch was built from.
    db
      .collection("orders")
      .aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $lookup: {
            from: "batches",
            localField: "batchId",
            foreignField: "_id",
            as: "batch",
          },
        },
        { $unwind: { path: "$batch", preserveNullAndEmptyArrays: true } },
        { $group: { _id: "$batch.category", sum: { $sum: "$totalAmount" } } },
        { $sort: { sum: -1 } },
      ])
      .toArray() as Promise<SumRow[]>,

    db
      .collection("orders")
      .aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: { $ifNull: ["$farmName", "$operatorEmail"] },
            sum: { $sum: "$totalAmount" },
          },
        },
        { $sort: { sum: -1 } },
        { $limit: 3 },
      ])
      .toArray() as Promise<SumRow[]>,

    db
      .collection("orders")
      .aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
            sum: { $sum: "$totalAmount" },
          },
        },
        { $sort: { "_id.y": 1, "_id.m": 1 } },
      ])
      .toArray() as Promise<MonthRow[]>,

    // Order status needs each order's batch — both collections are small
    // enough to read whole and join in memory.
    db
      .collection("orders")
      .find({}, { projection: { status: 1, paymentStatus: 1, batchId: 1 } })
      .toArray() as Promise<OrderDoc[]>,

    db
      .collection("batches")
      .find({}, { projection: { status: 1 } })
      .toArray() as Promise<BatchDoc[]>,
  ])

  // --- Users / operators ---
  let totalUsers = 0
  let totalOperators = 0
  let pendingOperators = 0

  for (const row of roleRows) {
    totalUsers += row.n

    if (row._id?.role === "operator") {
      totalOperators += row.n
      if (!row._id.verified) pendingOperators += row.n
    }
  }

  // --- Batches by status ---
  const batchStatusCounts: Record<BatchStatus, number> = {
    open: 0,
    dispatched: 0,
    delivered: 0,
    cancelled: 0,
  }
  let totalBatches = 0

  for (const row of batchStatusRows) {
    totalBatches += row.n
    if (row._id && row._id in batchStatusCounts) {
      batchStatusCounts[row._id as BatchStatus] = row.n
    }
  }

  // --- Revenue ---
  const totalRevenue = revenueRows[0]?.sum ?? 0

  const revenueByCategory = categoryRows
    .map((row) => ({
      name: row._id ? String(row._id) : "Other crops",
      total: row.sum,
    }))
    .sort((a, b) => b.total - a.total)

  const topGroups = groupRows.map((row) => ({
    name: row._id ? String(row._id) : "Unassigned group",
    total: row.sum,
  }))

  // --- Monthly buckets: last 8 calendar months, current month last ---
  const now = new Date()
  const buckets = Array.from({ length: 8 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 7 + index, 1)

    return {
      // Mongo's $month is 1-based, JS getDate-style keys are 0-based.
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: MONTH_LABELS[date.getMonth()],
      total: 0,
      current: index === 7,
    }
  })

  const bucketIndex = new Map(buckets.map((bucket, index) => [bucket.key, index]))

  for (const row of monthRows) {
    const index = bucketIndex.get(`${row._id.y}-${row._id.m - 1}`)
    if (index !== undefined) buckets[index].total = row.sum
  }

  const monthly: MonthlyBucket[] = buckets.map((bucket) => ({
    label: bucket.label,
    total: bucket.total,
    current: bucket.current,
  }))

  // --- Order status (batch-aware, mirrors lib/orders.ts) ---
  const orderStatusCounts: Record<OrderStatus, number> = {
    confirmed: 0,
    dispatched: 0,
    delivered: 0,
    cancelled: 0,
    failed: 0,
  }

  const batchStatusById = new Map(
    batchDocs.map((doc) => [String(doc._id), doc.status])
  )

  for (const order of orderDocs) {
    const status = deriveOrderStatus(
      order,
      batchStatusById.get(String(order.batchId))
    )
    orderStatusCounts[status] += 1
  }

  return {
    totalUsers,
    totalOperators,
    pendingOperators,
    totalBatches,
    totalRevenue,
    revenueByCategory,
    topGroups,
    monthly,
    orderStatusCounts,
    batchStatusCounts,
  }
}

// ৳15,42,860 — lakh-grouped, matching the design's figures.
export function formatTaka(amount: number): string {
  return `৳${amount.toLocaleString("en-IN")}`
}
