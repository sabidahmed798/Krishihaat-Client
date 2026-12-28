import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { TransactionsTable } from "@/components/dashboard/transactions-table"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  fetchAdminTransactions,
  formatTakaLakh,
} from "@/lib/admin-transactions"
import type { AdminTransaction } from "@/lib/order-types"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Transactions · KrishiHaat",
}

export default async function TransactionsPage() {
  const session = await requireRole("admin")

  let transactions: AdminTransaction[] = []
  let loadError: string | null = null

  try {
    transactions = await fetchAdminTransactions()
  } catch (error) {
    console.error("[transactions] Failed to load transactions:", error)
    loadError = "We couldn't load transactions right now. Please try again."
  }

  const validRevenue = transactions
    .filter((transaction) => transaction.status === "valid")
    .reduce((sum, transaction) => sum + transaction.amountTaka, 0)

  const displayName = session.user.name || session.user.email || "Admin"

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          Back to Home
        </Link>

        <div className="flex items-center gap-2.5">
          <span className="text-sm font-medium text-foreground">
            {displayName}
          </span>
          <Badge className="h-6 rounded-full bg-brand-teal/10 px-3 text-brand-teal">
            Admin
          </Badge>
        </div>
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        Transactions
      </h1>

      <Card className="gap-1.5 px-6 py-5 ring-brand-teal/15">
        <p className="text-sm text-muted-foreground">Total valid revenue</p>
        <p className="text-4xl font-bold text-brand-teal">
          {formatTakaLakh(validRevenue)}
        </p>
      </Card>

      {loadError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {loadError}
        </p>
      )}

      <TransactionsTable transactions={transactions} />
    </div>
  )
}
