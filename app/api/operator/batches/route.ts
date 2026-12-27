import type { NextRequest } from "next/server"

import { proxyToApi } from "@/lib/operator-api"

// Creates a batch on the Express API as the signed-in operator. The browser
// never sees a Bearer token — the session is exchanged for one here.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)

  if (!body || typeof body !== "object") {
    return Response.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    )
  }

  return proxyToApi("POST", "/batches", body)
}
