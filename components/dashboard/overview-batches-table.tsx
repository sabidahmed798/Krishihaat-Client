import {
  STATUS_BADGE,
  STATUS_LABELS,
  type OperatorBatch,
} from "@/components/dashboard/batches-table"
import { OverviewBatchAction } from "@/components/dashboard/overview-batch-action"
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

const COLUMNS = [
  "Batch",
  "Harvest",
  "Sold / total",
  "Price",
  "Status",
  "Action",
] as const

const kg = (value: number) => value.toLocaleString("en-US")
const taka = (value: number) => `৳${value.toLocaleString("en-US")}`

// The Overview's My Batches table: a compact preview of the latest batches
// with just the next status transition as the action.
export function OverviewBatchesTable({
  batches,
}: {
  batches: OperatorBatch[]
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#e2e6d6] bg-card">
      <Table>
        <TableHeader className="bg-brand-sage">
          <TableRow className="border-[#e2e6d6] hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead
                key={column}
                className="h-11 px-5 text-xs font-semibold tracking-wide text-brand-moss uppercase"
              >
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches.map((batch) => (
            <TableRow key={batch.id} className="border-[#eef0e6]">
              <TableCell className="px-5 py-4 text-sm font-medium text-foreground">
                {batch.name}
              </TableCell>
              <TableCell className="px-5 py-4 text-sm text-foreground">
                {batch.harvestDate}
              </TableCell>
              <TableCell className="px-5 py-4 text-sm text-foreground">
                {kg(batch.soldKg)} / {kg(batch.totalKg)} kg
              </TableCell>
              <TableCell className="px-5 py-4 text-sm text-foreground">
                {taka(batch.pricePerKg)}
              </TableCell>
              <TableCell className="px-5 py-4">
                <Badge
                  className={cn(
                    "h-6 rounded-full px-2.5 text-xs font-medium",
                    STATUS_BADGE[batch.status]
                  )}
                >
                  {STATUS_LABELS[batch.status]}
                </Badge>
              </TableCell>
              <TableCell className="px-5 py-4">
                <OverviewBatchAction id={batch.id} status={batch.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
