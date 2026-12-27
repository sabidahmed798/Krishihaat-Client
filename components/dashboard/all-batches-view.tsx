"use client"

import { useMemo, useState } from "react"

import {
  AllBatchesTable,
  type AdminBatch,
} from "@/components/dashboard/all-batches-table"
import type { OperatorBatchStatus } from "@/components/dashboard/batches-table"
import { cn } from "cn"

type BatchFilter = "all" | OperatorBatchStatus

// Exactly the pills from the design: one per status plus All.
const FILTERS: { value: BatchFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

// Status pills + the table. Filtering is pure client state — the page
// fetches the full list once and this narrows it.
export function AllBatchesView({ batches }: { batches: AdminBatch[] }) {
  const [filter, setFilter] = useState<BatchFilter>("all")

  const visible = useMemo(
    () =>
      filter === "all"
        ? batches
        : batches.filter((batch) => batch.status === filter),
    [batches, filter]
  )

  if (batches.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-14 text-center">
        <p className="text-sm font-medium text-foreground">No batches yet.</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Harvest batches listed by operator groups will appear here with their
          crop, harvest date and stock.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Filter batches by status"
        className="flex flex-wrap items-center gap-2.5"
      >
        {FILTERS.map((option) => {
          const isActive = filter === option.value

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(option.value)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? "border-brand-teal bg-brand-teal text-white"
                  : "border-[#e2e6d6] bg-card text-brand-ink hover:bg-brand-sage"
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            No {filter} batches.
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Batches move between statuses as operators dispatch and deliver
            them.
          </p>
        </div>
      ) : (
        <AllBatchesTable batches={visible} />
      )}
    </div>
  )
}
