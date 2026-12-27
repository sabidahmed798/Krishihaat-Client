import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { OrdersView } from "@/components/dashboard/orders-view"
import type { Order } from "@/lib/order-types"
import { fetchUserOrders } from "@/lib/orders"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "My Orders · KrishiHaat",
}

export default async function OrdersPage() {
  const session = await requireRole("user")

  let orders: Order[] = []
  let loadError: string | null = null

  try {
    orders = await fetchUserOrders(session.user.id)
  } catch (error) {
    console.error("[orders] Failed to load orders:", error)
    loadError = "We couldn't load your orders right now. Please try again."
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        Back to Home
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          My Orders
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Every pre-order you&apos;ve placed, with its payment and delivery
          status.
        </p>
      </div>

      {loadError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {loadError}
        </p>
      )}

      <OrdersView orders={orders} />
    </div>
  )
}
