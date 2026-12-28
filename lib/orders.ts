import "server-only"

import type Stripe from "stripe"

import { fetchBatch, type Batch } from "@/lib/batches"
import type {
  Order,
  OrderStatus,
  Payment,
  PaymentStatus,
  TransactionStatus,
} from "@/lib/order-types"
import { stripe } from "@/lib/stripe"

// Checkout sessions back both views: the pre-order endpoint stamps every one
// with the buyer and the batch, so both lists are filtered per user here.
const SESSION_LIMIT = 100

// A session still sitting on Stripe's payment page is neither an order nor a
// payment yet — only finished checkouts are listed.
function isSettled(session: Stripe.Checkout.Session) {
  return session.status === "complete" || session.status === "expired"
}

async function listUserSessions(
  userId: string
): Promise<Stripe.Checkout.Session[]> {
  if (!userId) return []

  const sessions = await stripe.checkout.sessions.list({
    limit: SESSION_LIMIT,
    // payment_method rides along so a row can show the real card brand.
    expand: ["data.payment_intent", "data.payment_intent.payment_method"],
  })

  return sessions.data.filter(
    (session) =>
      session.metadata?.userId === userId &&
      Boolean(session.metadata?.batchId) &&
      isSettled(session)
  )
}

// One batch lookup per distinct batch, failures tolerated: a row still shows
// with its checkout metadata when the API is unavailable.
export async function loadBatches(
  sessions: Stripe.Checkout.Session[]
): Promise<Map<string, Batch | null>> {
  const batches = new Map<string, Batch | null>()
  const batchIds = [
    ...new Set(
      sessions.map((session) => session.metadata?.batchId ?? "").filter(Boolean)
    ),
  ]

  await Promise.all(
    batchIds.map(async (batchId) => {
      try {
        batches.set(batchId, await fetchBatch(batchId))
      } catch {
        batches.set(batchId, null)
      }
    })
  )

  return batches
}

export function batchOf(
  session: Stripe.Checkout.Session,
  batches: Map<string, Batch | null>
): Batch | null {
  return batches.get(session.metadata?.batchId ?? "") ?? null
}

function toOrder(session: Stripe.Checkout.Session, batch: Batch | null): Order {
  const paid = session.payment_status === "paid"
  const batchStatus = batch?.status

  // An order only exists once Checkout finished. Everything else — a declined
  // card or a session the buyer walked away from — reads as failed.
  const status: OrderStatus =
    session.status === "expired" || !paid
      ? "failed"
      : batchStatus === "dispatched"
        ? "dispatched"
        : batchStatus === "delivered"
          ? "delivered"
          : batchStatus === "cancelled"
            ? "cancelled"
            : "confirmed"

  // Cancelled pre-orders are refunded, so the money has not landed yet.
  const payment: PaymentStatus = !paid
    ? "unpaid"
    : status === "cancelled"
      ? "refund_pending"
      : "paid"

  return {
    id: session.id,
    batchId: session.metadata?.batchId ?? "",
    batchTitle: batch?.title ?? session.metadata?.cropName ?? "Harvest batch",
    farmName: batch?.farmName ?? "—",
    quantityKg: Number(session.metadata?.quantityKg ?? 0) || 0,
    totalTaka: (session.amount_total ?? 0) / 100,
    harvestDate: batch?.harvestDate ?? null,
    status,
    payment,
    createdAt: new Date(session.created * 1000).toISOString(),
    cropName: batch?.cropName ?? session.metadata?.cropName ?? undefined,
    category: batch?.category,
    image: batch?.image,
  }
}

function toPayment(
  session: Stripe.Checkout.Session,
  batch: Batch | null
): Payment {
  const paymentIntent =
    typeof session.payment_intent === "object" ? session.payment_intent : null
  const paymentMethod =
    paymentIntent && typeof paymentIntent.payment_method === "object"
      ? paymentIntent.payment_method
      : null

  // Card brand when Stripe recorded one ("visa" → VISA), otherwise the payment
  // method type the session was opened with.
  const brand = paymentMethod?.card?.brand
  const method = (
    brand ??
    session.payment_method_types[0] ??
    "card"
  ).toUpperCase()

  // Short receipt reference: the tail of the real Stripe id, so the row can
  // still be traced back to a payment in the dashboard.
  const source = paymentIntent?.id ?? session.id
  const status: TransactionStatus =
    session.payment_status === "paid" ? "valid" : "failed"

  return {
    id: session.id,
    reference: `KH-${source.slice(-4).toUpperCase()}`,
    cropName: batch?.cropName ?? session.metadata?.cropName ?? "Harvest batch",
    amountTaka: (session.amount_total ?? 0) / 100,
    method,
    status,
    createdAt: new Date(session.created * 1000).toISOString(),
  }
}

// Every pre-order the signed-in buyer has placed, newest first.
export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const sessions = await listUserSessions(userId)
  const batches = await loadBatches(sessions)

  return sessions
    .map((session) => toOrder(session, batchOf(session, batches)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// Every payment the signed-in buyer has made, newest first.
export async function fetchUserPayments(userId: string): Promise<Payment[]> {
  const sessions = await listUserSessions(userId)
  const batches = await loadBatches(sessions)

  return sessions
    .map((session) => toPayment(session, batchOf(session, batches)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
