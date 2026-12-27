import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

const STATUS_COLORS: Record<OrderStatus, string> = {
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

  const total = orders.length
  const present = STATUS_ORDER.filter((status) => (counts.get(status) ?? 0) > 0)

  return (
    <Card className="ring-brand-teal/15">
      <CardHeader>
        <CardTitle className="font-serif text-[21px] font-semibold text-brand-ink">
          Orders by status
        </CardTitle>
        <CardDescription className="text-[13px] text-brand-ink/60">
          {total} orders in total
        </CardDescription>
      </CardHeader>

      <CardContent>
        {total === 0 ? (
          <p className="text-[13px] text-brand-ink/60">
            No orders yet — your status split appears here.
          </p>
        ) : (
          <>
            <div
              role="img"
              aria-label="Orders by status"
              className="flex h-2.5 overflow-hidden rounded-full"
            >
              {present.map((status) => (
                <div
                  key={status}
                  style={{
                    width: `${((counts.get(status) ?? 0) / total) * 100}%`,
                    backgroundColor: STATUS_COLORS[status],
                  }}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {present.map((status) => (
                <div key={status} className="flex items-center gap-2 text-[13px]">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[status] }}
                  />
                  <span className="flex-1 text-brand-ink">
                    {ORDER_STATUS_LABELS[status]}
                  </span>
                  <span className="font-semibold text-brand-ink">
                    {counts.get(status)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
