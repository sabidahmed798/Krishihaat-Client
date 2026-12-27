"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { OperatorBatchStatus } from "@/components/dashboard/batches-table"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toaster"
import { cn } from "cn"

// The status transitions the API allows, shown as one pill button on the
// Overview table (validated again server-side).
const NEXT_STATUS: Partial<
  Record<
    OperatorBatchStatus,
    { next: string; label: string; ok: string; fail: string }
  >
> = {
  open: {
    next: "dispatched",
    label: "Mark Dispatched",
    ok: "Batch marked dispatched.",
    fail: "Could not mark this batch dispatched.",
  },
  dispatched: {
    next: "delivered",
    label: "Mark Delivered",
    ok: "Batch marked delivered.",
    fail: "Could not mark this batch delivered.",
  },
}

// Action cell for one Overview row: the next status transition as a pill, or
// a quiet "Final" once there is nothing left to do.
export function OverviewBatchAction({
  id,
  status,
}: {
  id: string
  status: OperatorBatchStatus
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const transition = NEXT_STATUS[status]

  if (!transition) {
    return <span className="text-sm text-muted-foreground">Final</span>
  }

  // Open batches get the filled pill, dispatched ones the outline pill.
  const filled = status === "open"

  async function markNext() {
    if (pending) return

    const next = NEXT_STATUS[status]
    if (!next) return

    setPending(true)

    try {
      const response = await fetch(
        `/api/operator/batches/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: next.next }),
        }
      )

      const body = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(body?.message ?? next.fail)
      }

      router.refresh()
      toast.success(next.ok)
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Something went wrong."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      type="button"
      disabled={pending}
      onClick={markNext}
      className={cn(
        "h-10 rounded-full px-5 text-sm font-semibold",
        filled
          ? "bg-brand-teal text-white hover:bg-brand-teal-soft"
          : "border-brand-teal bg-transparent text-brand-teal hover:bg-brand-teal/10"
      )}
    >
      {pending ? "Working…" : transition.label}
    </Button>
  )
}
