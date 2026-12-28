import {
  StatusBreakdownCard,
  type StatusEntry,
} from "@/components/dashboard/status-breakdown-card"
import {
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from "@/lib/order-types"

// Display order for both the stacked bar and the legend: it reads
// confirmed → dispatched → delivered → cancelled → failed, which fills the
// legend two columns wide exactly like the design.
const STATUS_ORDER: OrderStatus[] = [
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
  "failed",
]

// Also used by the admin analytics page, whose status cards must read
// the same as the buyer's.
export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  confirmed: "var(--color-brand-orange)",
  // A clear blue rather than the near-black brand teal, so the segment
  // reads instantly next to orange and green (as in the design).
  dispatched: "#3d8bc9",
  delivered: "var(--color-brand-green)",
  cancelled: "var(--destructive)",
  failed: "var(--muted-foreground)",
}

// Every order the buyer has placed, split by status as one stacked bar.
export function OrdersByStatusCard({ orders }: { orders: Order[] }) {
  const counts = new Map<OrderStatus, number>()
  for (const order of orders) {
    counts.set(order.status, (counts.get(order.status) ?? 0) + 1)
  }

  const entries: StatusEntry[] = STATUS_ORDER.map((status) => ({
    key: status,
    label: ORDER_STATUS_LABELS[status],
    count: counts.get(status) ?? 0,
    color: ORDER_STATUS_COLORS[status],
  }))

  return (
    <StatusBreakdownCard
      title="Orders by status"
      description={`${orders.length} orders in total`}
      entries={entries}
      emptyText="No orders yet — your status split appears here."
    />
  )
}
