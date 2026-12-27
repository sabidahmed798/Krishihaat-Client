import { Badge } from "@/components/ui/badge"
import {
  STATUS_BADGE,
  STATUS_LABELS,
  type OperatorBatchStatus,
} from "@/components/dashboard/batches-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "cn"

// One row of the admin's marketplace-wide batch list.
export interface AdminBatch {
  id: string
  /** Batch title, e.g. "Ragbati Himsagar" */
  name: string
  /** Operator group's farm name, e.g. "Binand Growers" */
  operator: string
  /** Crop the batch belongs to, e.g. "Mango" */
  crop: string
  /** Harvest date already formatted, e.g. "10 Jun" */
  harvestLabel: string
  soldKg: number
  totalKg: number
  status: OperatorBatchStatus
}

const COLUMNS = [
  "Batch",
  "Operator",
  "Crop",
  "Harvest",
  "Sold / total",
  "Status",
] as const

const kg = (value: number) => value.toLocaleString("en-US")

// Every batch on the marketplace, any operator group, any status — the
// admin's read-only view (no actions, unlike the operator's My Batches).
export function AllBatchesTable({ batches }: { batches: AdminBatch[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e2e6d6] bg-card">
      <Table>
        <TableHeader className="bg-brand-sage">
          <TableRow className="border-[#e2e6d6] hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead
                key={column}
                className="h-11 px-5 text-xs font-medium tracking-wide text-brand-moss uppercase"
              >
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches.map((batch) => (
            <TableRow key={batch.id} className="border-[#eef0e6]">
              <TableCell className="px-5 py-4 text-[15px] font-medium text-foreground">
                {batch.name}
              </TableCell>
              <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                {batch.operator}
              </TableCell>
              <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                {batch.crop}
              </TableCell>
              <TableCell className="px-5 py-4 text-sm whitespace-nowrap text-muted-foreground">
                {batch.harvestLabel}
              </TableCell>
              <TableCell className="px-5 py-4 text-sm whitespace-nowrap text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {kg(batch.soldKg)}
                </span>{" "}
                / {kg(batch.totalKg)}
              </TableCell>
              <TableCell className="px-5 py-4">
                <Badge
                  className={cn(
                    "h-7 rounded-full px-3 text-xs font-medium",
                    STATUS_BADGE[batch.status]
                  )}
                >
                  {STATUS_LABELS[batch.status]}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
