"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toaster"
import type { OperatorBatchStatus } from "@/components/dashboard/batches-table"
import { cn } from "cn"

const pillClass = "h-9 rounded-full px-4 text-sm font-medium"

const viewOrdersClass = cn(
  pillClass,
  "bg-brand-sage text-brand-forest hover:bg-[#e2e9d4]"
)
const primaryClass = cn(
  pillClass,
  "bg-brand-forest text-white hover:bg-brand-forest-soft"
)
const editClass = cn(
  pillClass,
  "border border-border bg-background hover:bg-muted hover:text-foreground"
)
const dangerTextClass = cn(
  pillClass,
  "px-2 text-red-600 hover:bg-red-50 hover:text-red-700"
)

// The status transitions the API allows: open -> dispatched | cancelled,
// dispatched -> delivered (validated again server-side).
const NEXT_STATUS: Partial<
  Record<
    OperatorBatchStatus,
    { label: string; status: string; ok: string; fail: string }
  >
> = {
  open: {
    label: "Mark dispatched",
    status: "dispatched",
    ok: "Batch marked dispatched.",
    fail: "Could not mark this batch dispatched.",
  },
  dispatched: {
    label: "Mark delivered",
    status: "delivered",
    ok: "Batch marked delivered.",
    fail: "Could not mark this batch delivered.",
  },
}

// Row actions for one batch: status transitions (POSTed to the operator
// proxy), plus links to the edit and orders pages.
export function BatchActions({
  id,
  status,
}: {
  id: string
  status: OperatorBatchStatus
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const transition = NEXT_STATUS[status]
  const canEdit = status === "open"

  async function moveTo(
    nextStatus: string,
    failMessage: string,
    successMessage: string
  ) {
    if (pending) return

    if (
      nextStatus === "cancelled" &&
      !window.confirm("Cancel this batch? Buyers will be refunded.")
    ) {
      return
    }

    await runAction(failMessage, successMessage, () =>
      fetch(`/api/operator/batches/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      })
    )
  }

  async function removeBatch() {
    if (pending) return

    if (
      !window.confirm("Delete this batch permanently? This cannot be undone.")
    ) {
      return
    }

    await runAction("Could not delete this batch.", "Batch deleted.", () =>
      fetch(`/api/operator/batches/${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
    )
  }

  /** Shared wrapper: runs one request, toasts its outcome, refreshes. */
  async function runAction(
    failMessage: string,
    successMessage: string,
    request: () => Promise<Response>
  ) {
    if (pending) return

    setPending(true)

    try {
      const response = await request()

      const body = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(body?.message ?? failMessage)
      }

      router.refresh()
      toast.success(successMessage)
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Something went wrong."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          render={<Link href={`/dashboard/batches/${id}/orders`} />}
          className={viewOrdersClass}
        >
          View orders
        </Button>

        {transition && (
          <Button
            type="button"
            disabled={pending}
            onClick={() =>
              moveTo(transition.status, transition.fail, transition.ok)
            }
            className={primaryClass}
          >
            {pending ? "Working…" : transition.label}
          </Button>
        )}
      </div>

      {canEdit && (
        <div className="flex flex-wrap items-center gap-1">
          <Button
            render={<Link href={`/dashboard/batches/${id}/edit`} />}
            className={editClass}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() =>
              moveTo(
                "cancelled",
                "Could not cancel this batch.",
                "Batch cancelled."
              )
            }
            className={dangerTextClass}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={removeBatch}
            className={dangerTextClass}
          >
            Delete
          </Button>
        </div>
      )}
    </div>
  )
}
