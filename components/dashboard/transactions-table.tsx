"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ADMIN_TRANSACTION_STATUS_LABELS,
  type AdminTransaction,
  type AdminTransactionStatus,
} from "@/lib/order-types"
import { cn } from "cn"

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`

const FILTERS = [
  { value: "all", label: "All" },
  { value: "valid", label: "VALID" },
  { value: "failed", label: "FAILED" },
  { value: "cancelled", label: "CANCELLED" },
] as const

const COLUMNS = [
  "Transaction",
  "Buyer",
  "Operator",
  "Crop",
  "Amount",
  "Method",
  "Status",
] as const

const STATUS_BADGE: Record<AdminTransactionStatus, string> = {
  valid: "bg-brand-teal/10 text-brand-teal",
  failed: "bg-rose-100 text-rose-700",
  cancelled: "bg-amber-100 text-amber-700",
}

// Admin Transactions: one row per settled checkout, newest first, with a
// status filter above the table.
export function TransactionsTable({
  transactions,
}: {
  transactions: AdminTransaction[]
}) {
  const [filter, setFilter] = useState<string>("all")

  const rows =
    filter === "all"
      ? transactions
      : transactions.filter((transaction) => transaction.status === filter)

  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-medium text-foreground">
          No transactions yet.
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Checkout activity across the marketplace will appear here as soon as
          buyers place pre-orders.
        </p>
      </div>
    )
  }

  return (
    <Tabs value={filter} onValueChange={setFilter} className="gap-4">
      <TabsList>
        {FILTERS.map((option) => (
          <TabsTrigger key={option.value} value={option.value}>
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
          <p className="text-sm font-medium text-foreground">
            No {filter} transactions.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow className="hover:bg-transparent">
                {COLUMNS.map((column) => (
                  <TableHead
                    key={column}
                    className="h-11 px-4 text-xs font-semibold tracking-wide uppercase"
                  >
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="px-4 py-3.5 text-foreground">
                    {transaction.reference}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-foreground">
                    {transaction.buyer}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-muted-foreground">
                    {transaction.operator}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-muted-foreground">
                    {transaction.crop}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-foreground">
                    {taka(transaction.amountTaka)}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-muted-foreground">
                    {transaction.method}
                  </TableCell>
                  <TableCell className="px-4 py-3.5">
                    <Badge
                      className={cn(
                        "h-6 rounded-full px-3 uppercase",
                        STATUS_BADGE[transaction.status]
                      )}
                    >
                      {ADMIN_TRANSACTION_STATUS_LABELS[transaction.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Tabs>
  )
}
