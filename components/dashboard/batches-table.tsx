import { SproutIcon } from "lucide-react"

import { BatchActions } from "@/components/dashboard/batch-actions"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "cn"

// Matches the Express API's batch status enum (batch.model.ts).
export type OperatorBatchStatus =
  "open" | "dispatched" | "delivered" | "cancelled"

export interface OperatorBatch {
  id: string
  /** Batch display name, e.g. "Rajshahi Himsagar Mango" */
  name: string
  /** Crop the batch belongs to, e.g. "Himsagar Mango" */
  cropName: string
  /** User-supplied image URL, may be empty */
  image: string
  /** Harvest date already formatted for display, e.g. "11 Jan 2027" */
  harvestDate: string
  soldKg: number
  totalKg: number
  pricePerKg: number
  status: OperatorBatchStatus
}

const COLUMNS = [
  "Batch",
  "Harvest",
  "Sold / total",
  "Price",
  "Status",
  "Actions",
] as const

export const STATUS_LABELS: Record<OperatorBatchStatus, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

// Soft pills: green for open, blue for on the way, amber for done, rose for
// cancelled.
export const STATUS_BADGE: Record<OperatorBatchStatus, string> = {
  open: "bg-[#e7f0d8] text-[#3d6b28]",
  dispatched: "bg-[#dbe8f7] text-[#2f5f92]",
  delivered: "bg-[#fdeecb] text-[#8a6512]",
  cancelled: "bg-[#fbe2de] text-[#a33a2c]",
}

const kg = (value: number) => value.toLocaleString("en-US")
const taka = (value: number) => `৳${value.toLocaleString("en-US")}`

// My Batches: one row per batch listed by the operator group. The status
// filter lives in BatchesView — this component only renders what it gets.
export function BatchesTable({ batches }: { batches: OperatorBatch[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e2e6d6] bg-card">
      <Table>
        <TableHeader className="bg-brand-sage">
          <TableRow className="border-[#e2e6d6] hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead
                key={column}
                className="h-12 px-5 text-sm font-medium text-brand-moss"
              >
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches.map((batch) => (
            <TableRow key={batch.id} className="border-[#eef0e6]">
              <TableCell className="px-5 py-4 align-top whitespace-normal">
                <div className="flex items-start gap-3">
                  <BatchThumb image={batch.image} />
                  <div className="min-w-0">
                    <p className="text-[15px] leading-snug font-semibold text-foreground">
                      {batch.name}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {batch.cropName}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-5 py-4 align-top text-sm text-foreground">
                {batch.harvestDate}
              </TableCell>
              <TableCell className="px-5 py-4 align-top text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {kg(batch.soldKg)}
                </span>{" "}
                / {kg(batch.totalKg)} kg
              </TableCell>
              <TableCell className="px-5 py-4 align-top text-sm font-medium text-foreground">
                {taka(batch.pricePerKg)}
              </TableCell>
              <TableCell className="px-5 py-4 align-top">
                <Badge
                  className={cn(
                    "h-7 rounded-full px-3 text-xs font-medium",
                    STATUS_BADGE[batch.status]
                  )}
                >
                  {STATUS_LABELS[batch.status]}
                </Badge>
              </TableCell>
              <TableCell className="px-5 py-4 align-top">
                <BatchActions id={batch.id} status={batch.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// Square thumbnail with a sprout placeholder when the batch has no image.
function BatchThumb({ image }: { image: string }) {
  if (!image) {
    return (
      <span
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-sage text-brand-green"
      >
        <SproutIcon className="size-6" />
      </span>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- batch images are user-supplied URLs
    <img
      src={image}
      alt=""
      loading="lazy"
      className="size-14 shrink-0 rounded-xl bg-muted object-cover"
    />
  )
}
