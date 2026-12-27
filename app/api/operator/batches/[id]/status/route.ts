import type { NextRequest } from "next/server"

import { proxyToApi } from "@/lib/operator-api"

interface RouteContext {
  params: Promise<{ id: string }>
}

// Batch status transitions (open -> dispatched/cancelled, dispatched ->
// delivered) on the Express API. The service validates the transition.
export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params

  if (!id) {
    return Response.json(
      { success: false, message: "Missing batch id." },
      { status: 400 }
    )
  }

  const body = (await request.json().catch(() => null)) as {
    status?: unknown
  } | null

  if (!body || typeof body.status !== "string") {
    return Response.json(
      { success: false, message: "A status is required." },
      { status: 400 }
    )
  }

  return proxyToApi("PATCH", `/batches/${encodeURIComponent(id)}/status`, {
    status: body.status,
  })
}
