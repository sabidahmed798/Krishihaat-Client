import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { PaymentsTable } from "@/components/dashboard/payments-table"
import type { Payment } from "@/lib/order-types"
import { fetchUserPayments } from "@/lib/orders"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Payment History · KrishiHaat",
}

export default async function PaymentHistoryPage() {
  const session = await requireRole("user")

  let payments: Payment[] = []
  let loadError: string | null = null

  try {
    payments = await fetchUserPayments(session.user.id)
  } catch (error) {
    console.error("[payments] Failed to load payments:", error)
    loadError = "We couldn't load your payments right now. Please try again."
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
          Payment History
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Every payment you&apos;ve made for a pre-order, with its reference and
          result.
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

      <PaymentsTable payments={payments} />
    </div>
  )
}
