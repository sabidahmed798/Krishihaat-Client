import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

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
import { apiFetch, ApiError } from "@/lib/operator-api"
import { requireRole } from "@/lib/session"
import { cn } from "cn"

export const metadata = {
  title: "Batch Orders · KrishiHaat",
}

// Shapes returned by GET /api/batches/:id/orders (batch + order models).
interface ApiOrder {
  _id: string
  buyerName: string
  buyerPhone: string
  quantityKg: number
  totalAmount: number
  status: string
  paymentStatus: string
  createdAt: string
}

interface BatchOrdersResult {
  batch: { _id: string; title: string; status: string }
  orders: ApiOrder[]
  summary: {
    totalOrders: number
    totalKgSold: number
    kgLeft: number
    revenue: number
  }
}

const ORDER_STATUS_BADGE: Record<string, string> = {
  pending: "bg-slate-100 text-slate-600",
  confirmed: "bg-sky-100 text-sky-700",
  dispatched: "bg-violet-100 text-violet-700",
  delivered: "bg-amber-100 text-amber-700",
  failed: "bg-rose-100 text-rose-700",
  cancelled: "bg-rose-100 text-rose-700",
}

const PAYMENT_BADGE: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  unpaid: "bg-slate-100 text-slate-600",
  refund_pending: "bg-orange-100 text-orange-700",
}

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`
const kg = (value: number) => `${value.toLocaleString("en-US")} kg`

// "10 Jul 2026"
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function BatchOrdersPage({ params }: PageProps) {
  await requireRole("operator")
  const { id } = await params

  let result: BatchOrdersResult | null = null
  let loadError: string | null = null

  try {
    result = await apiFetch<BatchOrdersResult>(
      `/batches/${encodeURIComponent(id)}/orders`
    )
  } catch (error) {
    // Unknown id and other operators' batches both answer 404.
    if (error instanceof ApiError && error.status === 404) notFound()
    loadError =
      error instanceof Error ? error.message : "Failed to load the orders."
  }

  if (loadError || !result) {
    return (
      <div className="flex w-full flex-col gap-6">
        <BackLink />
        <div
          role="alert"
          className="rounded-xl border border-border bg-card px-6 py-14 text-center"
        >
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t load these orders.
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {loadError}
          </p>
          <Button
            render={<Link href="/dashboard/batches" />}
            className="mt-5 rounded-full"
          >
            Back to My Batches
          </Button>
        </div>
      </div>
    )
  }

  const { batch, orders, summary } = result

  return (
    <div className="flex w-full flex-col gap-6">
      <BackLink />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{batch.title}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total orders" value={String(summary.totalOrders)} />
        <SummaryCard label="Sold" value={kg(summary.totalKgSold)} />
        <SummaryCard label="Still available" value={kg(summary.kgLeft)} />
        <SummaryCard label="Revenue" value={taka(summary.revenue)} />
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
          <p className="text-sm font-medium text-foreground">No orders yet.</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Pre-orders for this batch will appear here as buyers place them.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow className="hover:bg-transparent">
                {[
                  "Buyer",
                  "Contact",
                  "Quantity",
                  "Amount",
                  "Status",
                  "Payment",
                  "Date",
                ].map((column) => (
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
                <TableRow key={order._id}>
                  <TableCell className="px-4 py-3.5 font-medium text-foreground">
                    {order.buyerName}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-muted-foreground">
                    {order.buyerPhone}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-muted-foreground">
                    {kg(order.quantityKg)}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-muted-foreground">
                    {taka(order.totalAmount)}
                  </TableCell>
                  <TableCell className="px-4 py-3.5">
                    <Badge
                      className={cn(
                        "h-6 rounded-full px-3",
                        ORDER_STATUS_BADGE[order.status] ??
                          "bg-slate-100 text-slate-600"
                      )}
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3.5">
                    <Badge
                      className={cn(
                        "h-6 rounded-full px-3",
                        PAYMENT_BADGE[order.paymentStatus] ??
                          "bg-slate-100 text-slate-600"
                      )}
                    >
                      {order.paymentStatus.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold text-foreground">{value}</p>
    </div>
  )
}

function BackLink() {
  return (
    <Link
      href="/dashboard/batches"
      className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon aria-hidden="true" />
      Back to My Batches
    </Link>
  )
}
