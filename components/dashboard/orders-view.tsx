"use client"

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type Order,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/order-types"
import { cn } from "cn"

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`

type FilterValue = "all" | OrderStatus

const FILTERS: ReadonlyArray<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
]

const STATUS_BADGE: Record<OrderStatus, string> = {
  confirmed: "bg-brand-teal/10 text-brand-teal",
  dispatched: "bg-sky-100 text-sky-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
  failed: "bg-rose-100 text-rose-700",
}

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  paid: "bg-brand-teal/10 text-brand-teal",
  refund_pending: "bg-amber-100 text-amber-700",
  unpaid: "bg-muted text-muted-foreground",
}

const COLUMNS = [
  "Batch",
  "Farm",
  "Kg",
  "Total",
  "Harvest",
  "Status",
  "Payment",
] as const

// "10 Jun" — the harvest column only needs the day and month.
const formatHarvest = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })
    : "—"

function Pill({ label, className }: { label: string; className: string }) {
  return (
    <Badge className={cn("h-6 rounded-full px-3", className)}>{label}</Badge>
  )
}

function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-medium text-foreground">
          No orders in this list yet.
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Pre-order a harvest batch and your payment, quantity and delivery
          status will show up here.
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
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="px-4 py-3.5 font-medium text-foreground">
                {order.batchTitle}
              </TableCell>
              <TableCell className="px-4 py-3.5 text-muted-foreground">
                {order.farmName}
              </TableCell>
              <TableCell className="px-4 py-3.5 text-foreground">
                {order.quantityKg.toLocaleString("en-US")}
              </TableCell>
              <TableCell className="px-4 py-3.5 font-medium text-foreground">
                {taka(order.totalTaka)}
              </TableCell>
              <TableCell className="px-4 py-3.5 text-muted-foreground">
                {formatHarvest(order.harvestDate)}
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <Pill
                  label={ORDER_STATUS_LABELS[order.status]}
                  className={STATUS_BADGE[order.status]}
                />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <Pill
                  label={PAYMENT_STATUS_LABELS[order.payment]}
                  className={PAYMENT_BADGE[order.payment]}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// The My Orders body: status filter chips over the order table, mirroring the
// dashboard design. Filtering happens client-side — the list is already the
// signed-in buyer's.
export function OrdersView({ orders }: { orders: Order[] }) {
  const groups = FILTERS.map((filter) => ({
    ...filter,
    rows:
      filter.value === "all"
        ? orders
        : orders.filter((order) => order.status === filter.value),
  }))

  return (
    <Tabs defaultValue="all" className="gap-5">
      <TabsList>
        {groups.map((group) => (
          <TabsTrigger key={group.value} value={group.value}>
            {group.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {groups.map((group) => (
        <TabsContent key={group.value} value={group.value}>
          <OrdersTable orders={group.rows} />
        </TabsContent>
      ))}
    </Tabs>
  )
}
