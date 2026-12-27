import type { NextRequest } from "next/server"

import { proxyToApi } from "@/lib/operator-api"

interface RouteContext {
  params: Promise<{ id: string }>
}

// Edits one of the operator's open batches on the Express API.
export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params

  if (!id) {
    return Response.json(
      { success: false, message: "Missing batch id." },
      { status: 400 }
    )
  }

  const body = await request.json().catch(() => null)

  if (!body || typeof body !== "object") {
    return Response.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    )
  }

  return proxyToApi("PATCH", `/batches/${encodeURIComponent(id)}`, body)
}

// Deletes one of the operator's open batches on the Express API.
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params

  if (!id) {
    return Response.json(
      { success: false, message: "Missing batch id." },
      { status: 400 }
    )
  }

  return proxyToApi("DELETE", `/batches/${encodeURIComponent(id)}`, undefined)
}
