import "server-only"

import type Stripe from "stripe"

import type { Batch } from "@/lib/batches"
import { getDb } from "@/lib/mongodb"
import { batchOf, loadBatches } from "@/lib/orders"
import type {
  AdminTransaction,
  AdminTransactionStatus,
} from "@/lib/order-types"
import { stripe } from "@/lib/stripe"

// Admin Transactions: the platform-wide view of the same Stripe checkout
// sessions Payment History reads per buyer, with the buyer and operator
// joined in so each row answers who paid whom for what.

const SESSION_LIMIT = 100

// A session still sitting on Stripe's payment page is not a transaction yet.
function isSettled(session: Stripe.Checkout.Session) {
  return session.status === "complete" || session.status === "expired"
}

interface UserDoc {
  _id: string
  name?: string
  email?: string
}

// "Rahim" — the name better-auth stored, falling back to the email's handle
// and finally to a generic label for guest checkouts.
function buyerLabel(
  doc: UserDoc | undefined,
  session: Stripe.Checkout.Session
) {
  if (doc?.name) return doc.name
  if (doc?.email) return doc.email.split("@")[0]
  return (
    session.customer_details?.name ??
    session.customer_details?.email ??
    "Guest buyer"
  )
}

function toTransaction(
  session: Stripe.Checkout.Session,
  buyer: string,
  batch: Batch | null
): AdminTransaction {
  const paymentIntent =
    typeof session.payment_intent === "object" ? session.payment_intent : null
  const paymentMethod =
    paymentIntent && typeof paymentIntent.payment_method === "object"
      ? paymentIntent.payment_method
      : null

  // Card brand when Stripe recorded one ("visa" → VISA), otherwise the
  // payment method type the session was opened with.
  const brand = paymentMethod?.card?.brand
  const method = (
    brand ??
    session.payment_method_types[0] ??
    "card"
  ).toUpperCase()

  // Money landed → valid; a cancelled payment intent → cancelled; anything
  // else (expired session, declined card) → failed.
  const status: AdminTransactionStatus =
    session.payment_status === "paid"
      ? "valid"
      : paymentIntent?.status === "canceled"
        ? "cancelled"
        : "failed"

  // Short receipt reference: the tail of the real Stripe id, so the row can
  // still be traced back to a payment in the dashboard.
  const source = paymentIntent?.id ?? session.id

  return {
    id: session.id,
    reference: `KH-${source.slice(-4).toUpperCase()}`,
    buyer,
    // The operator behind the batch is the farm/group the buyer paid.
    operator: batch?.farmName || batch?.operatorName || "—",
    crop: batch?.cropName ?? session.metadata?.cropName ?? "Harvest batch",
    amountTaka: (session.amount_total ?? 0) / 100,
    method,
    status,
    createdAt: new Date(session.created * 1000).toISOString(),
  }
}

// Every settled checkout on the platform, newest first.
export async function fetchAdminTransactions(): Promise<AdminTransaction[]> {
  const sessions = await stripe.checkout.sessions.list({
    limit: SESSION_LIMIT,
    // payment_intent rides along so a row can show the real card brand and
    // tell a cancelled payment from a merely expired session.
    expand: ["data.payment_intent", "data.payment_intent.payment_method"],
  })

  const settled = sessions.data.filter(isSettled)
  const batches = await loadBatches(settled)

  // Buyer names come from better-auth's `user` collection, keyed by the
  // userId stamped on the session at checkout time.
  const userIds = [
    ...new Set(
      settled.map((session) => session.metadata?.userId ?? "").filter(Boolean)
    ),
  ]

  const usersById = new Map<string, UserDoc>()

  if (userIds.length > 0) {
    const db = await getDb()
    const users = await db
      .collection<UserDoc>("user")
      .find({ _id: { $in: userIds } }, { projection: { name: 1, email: 1 } })
      .toArray()

    for (const user of users) usersById.set(String(user._id), user)
  }

  return settled
    .map((session) => {
      const batch = batchOf(session, batches)
      const userId = session.metadata?.userId ?? ""

      return toTransaction(
        session,
        buyerLabel(usersById.get(userId), session),
        batch
      )
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// ৳18.6L — the compact lakh figure the revenue card shows.
export function formatTakaLakh(amount: number): string {
  if (amount >= 100_000) return `৳${(amount / 100_000).toFixed(1)}L`
  if (amount >= 1_000) return `৳${(amount / 1_000).toFixed(1)}K`
  return `৳${amount.toLocaleString("en-US")}`
}
