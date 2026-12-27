"use client"

import Link from "next/link"
import { useMemo, useState } from "react"

import {
  BatchesTable,
  type OperatorBatch,
  type OperatorBatchStatus,
} from "@/components/dashboard/batches-table"
import { Button } from "@/components/ui/button"
import { cn } from "cn"

type BatchFilter = "all" | OperatorBatchStatus

const FILTERS: { value: BatchFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

// Filter pills, the Add a batch button and the table itself. The filter is
// pure client state — the page always renders the full list once.
export function BatchesView({ batches }: { batches: OperatorBatch[] }) {
  const [filter, setFilter] = useState<BatchFilter>("all")

  const counts = useMemo(() => {
    const totals: Record<BatchFilter, number> = {
      all: batches.length,
      open: 0,
      dispatched: 0,
      delivered: 0,
      cancelled: 0,
    }

    for (const batch of batches) totals[batch.status] += 1

    return totals
  }, [batches])

  const visible =
    filter === "all"
      ? batches
      : batches.filter((batch) => batch.status === filter)

  if (batches.length === 0) return <NoBatchesYet />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Filter batches by status"
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#e2e6d6] bg-card p-1.5 shadow-[0_1px_2px_rgba(17,42,51,0.04)]"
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
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-forest text-white"
                    : "text-brand-moss hover:bg-brand-sage hover:text-brand-forest"
                )}
              >
                {option.label}{" "}
                <span
                  className={cn(
                    "font-normal",
                    isActive ? "text-white/70" : "text-brand-moss/70"
                  )}
                >
                  {counts[option.value]}
                </span>
              </button>
            )
          })}
        </div>

        <Button
          render={<Link href="/dashboard/inventory" />}
          className="h-11 rounded-full bg-brand-gold px-6 text-sm font-semibold text-brand-ink shadow-[0_1px_2px_rgba(17,42,51,0.08)] hover:bg-[#d69914]"
        >
          Add a batch
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            No {filter} batches.
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Batches move between statuses as you dispatch and deliver them.
          </p>
        </div>
      ) : (
        <BatchesTable batches={visible} />
      )}
    </div>
  )
}

function NoBatchesYet() {
  return (
    <div className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-14 text-center">
      <p className="text-sm font-medium text-foreground">No batches yet.</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
        Harvest batches you list will appear here with their status, stock and
        orders.
      </p>
      <Button
        render={<Link href="/dashboard/inventory" />}
        className="mt-5 h-11 rounded-full bg-brand-gold px-6 text-sm font-semibold text-brand-ink hover:bg-[#d69914]"
      >
        Add a batch
      </Button>
    </div>
  )
}
