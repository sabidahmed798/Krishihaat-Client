import "server-only"

import { createHmac } from "node:crypto"

import { API_BASE_URL } from "@/lib/batches"
import { normalizeRole } from "@/lib/roles"
import { getCurrentSession } from "@/lib/session"

// JWT bridge to the Express API (krishihaat-server).
//
// The API's verifyToken middleware expects `Authorization: Bearer <jwt>` signed
// with the shared JWT_SECRET, while this app authenticates with better-auth
// session cookies. Every server-side call therefore mints a short-lived token
// from the current session — the secret never leaves the server.

const TOKEN_TTL_SECONDS = 60 * 60 * 12 // 12 hours

function base64url(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url")
}

/** Signs a HS256 JWT the Express API accepts (payload needs `email`). */
export function signApiToken(email: string, role?: string): string {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error("JWT_SECRET is not set in environment variables")
  }

  const issuedAt = Math.floor(Date.now() / 1000)
  const header = base64url({ alg: "HS256", typ: "JWT" })
  const payload = base64url({
    email,
    role,
    iat: issuedAt,
    exp: issuedAt + TOKEN_TTL_SECONDS,
  })
  const signature = createHmac("sha256", secret)
    .update(`${header}.${payload}`)
    .digest("base64url")

  return `${header}.${payload}.${signature}`
}

/** Error carrying the API's own message + HTTP status. */
export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

interface ApiEnvelope {
  success?: boolean
  message?: string
  data?: unknown
}

async function readEnvelope(response: Response): Promise<ApiEnvelope | null> {
  try {
    return (await response.json()) as ApiEnvelope
  } catch {
    return null
  }
}

function unreachableError(): ApiError {
  return new ApiError(
    "Could not reach the API server. Make sure it is running on port 5000.",
    502
  )
}

/**
 * Calls `${API_BASE_URL}/api${path}` as the signed-in user. Returns the
 * envelope's `data` on success, throws `ApiError` (API message + status)
 * otherwise. For server components and route handlers only.
 */
export async function apiFetch<T>(
  path: string,
  init?: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown }
): Promise<T> {
  const session = await getCurrentSession()

  if (!session?.user?.email) {
    throw new ApiError("You must be signed in.", 401)
  }

  const token = signApiToken(
    session.user.email,
    normalizeRole(session.user.role)
  )

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      method: init?.method ?? "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    })
  } catch {
    throw unreachableError()
  }

  const envelope = await readEnvelope(response)

  if (!response.ok || envelope?.success === false) {
    throw new ApiError(
      envelope?.message ?? `Request failed (${response.status}).`,
      response.status
    )
  }

  return (envelope?.data ?? envelope) as T
}

/**
 * Forwards a browser request to the Express API after checking the session —
 * used by the /api/operator/* proxy routes so Bearer tokens never reach the
 * browser.
 */
export async function proxyToApi(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body: unknown
): Promise<Response> {
  const session = await getCurrentSession()

  if (!session?.user?.email) {
    return Response.json(
      { success: false, message: "You must be signed in." },
      { status: 401 }
    )
  }

  const role = normalizeRole(session.user.role)

  if (role !== "operator" && role !== "admin") {
    return Response.json(
      { success: false, message: "Operator access required." },
      { status: 403 }
    )
  }

  const token = signApiToken(session.user.email, role)

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body ?? {}),
      cache: "no-store",
    })
  } catch {
    return Response.json(
      {
        success: false,
        message:
          "Could not reach the API server. Make sure it is running on port 5000.",
      },
      { status: 502 }
    )
  }

  const text = await response.text()

  return new Response(text, {
    status: response.status,
    headers: { "Content-Type": "application/json" },
  })
}
