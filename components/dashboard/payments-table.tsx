import Link from "next/link"

import { ArrowRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  TRANSACTION_STATUS_LABELS,
  type Payment,
  type TransactionStatus,
} from "@/lib/order-types"
import { cn } from "cn"

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`

const COLUMNS = [
  "Crop",
  "Amount",
  "Transaction ID",
  "Method",
  "Status",
  "Date",
] as const

const STATUS_BADGE: Record<TransactionStatus, string> = {
  valid: "bg-brand-teal/10 text-brand-teal",
  failed: "bg-rose-100 text-rose-700",
}

// "18 Dec" — the date column only needs the day and month.
const formatDay = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })

// Payment History: one row per settled checkout, newest first.
export function PaymentsTable({ payments }: { payments: Payment[] }) {
  if (payments.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-medium text-foreground">No payments yet.</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Your card payments, refunds and receipts will appear here as soon as
          you complete a pre-order.
        </p>
        <Button
          render={<Link href="/harvest-batches" />}
          className="mt-5 rounded-full"
        >
          Browse harvest batches
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </div>
    )
  }

  return (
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
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell className="px-4 py-3.5 text-foreground">
                {payment.cropName}
              </TableCell>
              <TableCell className="px-4 py-3.5 font-medium text-foreground">
                {taka(payment.amountTaka)}
              </TableCell>
              <TableCell className="px-4 py-3.5 text-muted-foreground">
                {payment.reference}
              </TableCell>
              <TableCell className="px-4 py-3.5 text-muted-foreground">
                {payment.method}
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <Badge
                  className={cn(
                    "h-6 rounded-full px-3",
                    STATUS_BADGE[payment.status]
                  )}
                >
                  {TRANSACTION_STATUS_LABELS[payment.status]}
                </Badge>
              </TableCell>
              <TableCell className="px-4 py-3.5 text-muted-foreground">
                {formatDay(payment.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
