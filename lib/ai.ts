import { API_BASE_URL } from "@/lib/batches"

// Browser → our own Express API (krishihaat-server) → Gemini.
// The Gemini key lives only in the server's .env; this never touches it.

export interface ChatTurn {
  role: "user" | "assistant"
  content: string
}

export interface AssistantReply {
  reply: string
  /** Friendly note when Gemini was skipped (missing key, rate limit, outage). */
  notice?: string
}

interface AiEnvelope {
  success?: boolean
  message?: string
  data?: { reply?: string; mode?: string; notice?: string }
}

/**
 * Sends `message` plus the prior conversation to POST /api/ai and returns the
 * assistant's reply (plus a `notice` when the server fell back to its offline
 * engine). Throws an Error with a user-friendly message when the call fails.
 */
export async function askAssistant(
  message: string,
  history: ChatTurn[]
): Promise<AssistantReply> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/api/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    })
  } catch {
    throw new Error(
      "Couldn't reach the assistant. Check your connection and try again."
    )
  }

  let body: AiEnvelope | null = null
  try {
    body = (await response.json()) as AiEnvelope
  } catch {
    // Non-JSON response; the generic message below covers it.
  }

  if (!response.ok || body?.success === false || !body?.data?.reply) {
    throw new Error(
      body?.message ?? "Something went wrong while asking the assistant."
    )
  }

  return { reply: body.data.reply, notice: body.data.notice }
}
