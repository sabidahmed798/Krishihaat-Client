import Link from "next/link"
import { CheckIcon } from "lucide-react"

import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from "@/lib/order-types"

// The delivery stepper: confirmed → dispatched → delivered.
const STEPS: OrderStatus[] = ["confirmed", "dispatched", "delivered"]

// "17 Dec 2026"
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

// Pre-orders that are still moving towards the buyer, soonest harvest first.
export function ActiveOrdersCard({ orders }: { orders: Order[] }) {
  const active = orders
    .filter(
      (order) => order.status === "confirmed" || order.status === "dispatched"
    )
    .sort((a, b) => {
      // Orders without a harvest date sink to the bottom.
      if (!a.harvestDate) return 1
      if (!b.harvestDate) return -1
      return a.harvestDate.localeCompare(b.harvestDate)
    })
    .slice(0, 6)

  return (
    <Card className="ring-brand-teal/15">
      <CardHeader>
        <CardTitle className="font-serif text-[21px] font-semibold text-brand-ink">
          On the way to you
        </CardTitle>
        <CardAction>
          <Link
            href="/dashboard/orders"
            className="text-[13px] text-brand-ink/70 underline-offset-4 transition-colors hover:text-brand-ink hover:underline"
          >
            All orders
          </Link>
        </CardAction>
      </CardHeader>

      <CardContent>
        {active.length === 0 ? (
          <p className="text-[13px] text-brand-ink/60">
            Nothing on the way yet — pre-order a batch to see it here.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {active.map((order) => {
              const currentIndex = STEPS.indexOf(order.status)

              return (
                <li key={order.id}>
                  <p className="text-[15px] font-medium text-brand-ink">
                    {order.batchTitle}
                  </p>
                  <p className="mt-0.5 text-[13px] text-brand-ink/60">
                    {order.quantityKg.toLocaleString("en-US")} kg, harvest on{" "}
                    {order.harvestDate ? formatDate(order.harvestDate) : "TBC"}
                  </p>

                  <div className="mt-2 flex items-center gap-1.5">
                    {STEPS.map((step, index) =>
                      index <= currentIndex ? (
                        <span
                          key={step}
                          aria-label={`${ORDER_STATUS_LABELS[step]} step done`}
                          className="flex size-4 items-center justify-center rounded-full bg-brand-forest"
                        >
                          <CheckIcon aria-hidden="true" className="size-2.5 text-white" />
                        </span>
                      ) : (
                        <span
                          key={step}
                          aria-hidden="true"
                          className="flex size-4 items-center justify-center rounded-full border border-brand-teal/40 text-[9px] text-brand-ink/70"
                        >
                          {index + 1}
                        </span>
                      )
                    )}
                    <span className="ml-1 text-[13px] font-medium text-brand-ink">
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
