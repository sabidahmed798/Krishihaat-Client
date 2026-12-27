import { NextResponse } from "next/server"
import { headers } from "next/headers"

import { BatchNotFoundError, fetchBatch } from "@/lib/batches"
import { getCurrentSession } from "@/lib/session"
import { stripe } from "@/lib/stripe"

// Stripe's smallest charge for BDT is ৳50.00 (5000 paisa).
const MINIMUM_AMOUNT_PAISA = 5000

const jsonError = (error: string, status: number) =>
  NextResponse.json({ error }, { status })

// Creates a Stripe Checkout Session for a pre-order and hands back its URL,
// which the pre-order card navigates to. Pricing is always recomputed from the
// batch on the server so the client can never set its own amount.
export async function POST(request: Request) {
  try {
    const form = await request.formData()

    const batchId = String(form.get("batchId") ?? "").trim()
    const phone = String(form.get("phone") ?? "").trim()
    const address = String(form.get("address") ?? "").trim()
    const quantityKg = Number(form.get("quantity"))

    if (!batchId) return jsonError("Missing batch id.", 400)
    if (!phone) return jsonError("A phone number is required.", 400)
    if (!address) return jsonError("A delivery address is required.", 400)
    if (!Number.isFinite(quantityKg) || quantityKg <= 0) {
      return jsonError("Enter a quantity in kg.", 400)
    }

    let batch
    try {
      batch = await fetchBatch(batchId)
    } catch (error) {
      if (error instanceof BatchNotFoundError) {
        return jsonError("This harvest batch no longer exists.", 404)
      }
      throw error
    }

    if (batch.status !== "open") {
      return jsonError("This batch is no longer open for pre-orders.", 409)
    }
    if (quantityKg < batch.minOrderKg) {
      return jsonError(
        `Minimum order is ${batch.minOrderKg.toLocaleString("en-US")} kg.`,
        400
      )
    }
    if (quantityKg > batch.availableKg) {
      return jsonError(
        `Only ${batch.availableKg.toLocaleString("en-US")} kg is still available.`,
        400
      )
    }

    const total = quantityKg * batch.pricePerKg + batch.deliveryCharge
    const unitAmount = Math.round(total * 100)

    if (unitAmount < MINIMUM_AMOUNT_PAISA) {
      return jsonError(
        `Stripe requires a minimum charge of ৳${(MINIMUM_AMOUNT_PAISA / 100).toLocaleString("en-US")}. Increase the quantity.`,
        400
      )
    }

    // Stamp the buyer so My Orders only lists their own pre-orders. A guest
    // checkout still succeeds, it just isn't linked to an account.
    let userId = ""
    try {
      userId = (await getCurrentSession())?.user.id ?? ""
    } catch {
      userId = ""
    }

    const headersList = await headers()
    const origin =
      headersList.get("origin") ??
      process.env.NEXT_PUBLIC_APP_URL ??
      "http://localhost:3000"

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "bdt",
            unit_amount: unitAmount,
            product_data: {
              name: batch.title,
              description: `${quantityKg.toLocaleString("en-US")} kg × ৳${batch.pricePerKg.toLocaleString("en-US")}/kg + ৳${batch.deliveryCharge.toLocaleString("en-US")} delivery`,
            },
          },
        },
      ],
      metadata: {
        userId,
        batchId: batch._id,
        cropName: batch.cropName,
        quantityKg: String(quantityKg),
        phone,
        address,
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/canceled?batchId=${encodeURIComponent(batchId)}`,
    })

    if (!session.url) {
      return jsonError("Stripe did not return a checkout URL.", 502)
    }

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error("[checkout_sessions] Failed to create session:", error)

    const message =
      error instanceof Error && error.message
        ? error.message
        : "Could not start checkout."

    const status =
      typeof error === "object" &&
      error !== null &&
      "statusCode" in error &&
      typeof error.statusCode === "number"
        ? error.statusCode
        : 500

    return jsonError(message, status)
  }
}
