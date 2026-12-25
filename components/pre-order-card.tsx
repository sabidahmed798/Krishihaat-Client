"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Batch } from "@/lib/batches"

const inputClass = "h-10 rounded-lg px-3"

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`

// The sticky pre-order panel on the right of the batch detail page: price,
// buyer details, a live quantity total and the Pre-order Now action.
export function PreOrderCard({ batch }: { batch: Batch }) {
  const soldOut = batch.availableKg <= 0

  const [phone, setPhone] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [quantity, setQuantity] = React.useState(String(batch.minOrderKg))
  const [quantityEdited, setQuantityEdited] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null)

  const quantityKg = quantity.trim() === "" ? Number.NaN : Number(quantity)

  // Sold-out batches drop the upper bound so the field is not invalid on load;
  // the action below is disabled instead.
  const quantityError = soldOut
    ? null
    : !Number.isFinite(quantityKg) || quantityKg <= 0
      ? "Enter a quantity in kg."
      : quantityKg < batch.minOrderKg
        ? `Minimum order is ${batch.minOrderKg.toLocaleString("en-US")} kg.`
        : quantityKg > batch.availableKg
          ? `Only ${batch.availableKg.toLocaleString("en-US")} kg is still available.`
          : null

  const orderedKg = Number.isFinite(quantityKg) ? quantityKg : 0
  const total = orderedKg * batch.pricePerKg + batch.deliveryCharge

  return (
    <form
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-20 lg:self-start"
      onSubmit={(event) => {
        event.preventDefault()
        if (submitting || soldOut || quantityError) return

        const form = event.currentTarget
        setSubmitting(true)
        setCheckoutError(null)

        const body = new FormData(form)
        body.set("batchId", batch._id)

        fetch("/api/checkout_sessions", { method: "POST", body })
          .then(async (response) => {
            const data = (await response.json().catch(() => null)) as {
              url?: string
              error?: string
            } | null

            if (!response.ok || !data?.url) {
              throw new Error(
                data?.error ?? "Could not start checkout. Please try again."
              )
            }

            // Full page navigation: Stripe hosts the payment page.
            window.location.assign(data.url)
          })
          .catch((error: unknown) => {
            setCheckoutError(
              error instanceof Error
                ? error.message
                : "Could not start checkout. Please try again."
            )
            setSubmitting(false)
          })
      }}
    >
      <p className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-2xl leading-none font-bold text-brand-teal">
          {taka(batch.pricePerKg)}
        </span>
        <span className="text-sm text-muted-foreground">
          per kg · delivery {taka(batch.deliveryCharge)}
        </span>
      </p>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">Phone</span>
        <Input
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="01700000000"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">
          Delivery address
        </span>
        <Input
          name="address"
          placeholder="House 12, Dhanmondi, Dhaka"
          required
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">
          Quantity (kg)
        </span>
        <Input
          name="quantity"
          type="number"
          inputMode="numeric"
          min={batch.minOrderKg}
          max={soldOut ? undefined : batch.availableKg}
          step={1}
          required
          aria-invalid={quantityEdited && quantityError ? true : undefined}
          value={quantity}
          onChange={(event) => {
            setQuantity(event.target.value)
            setQuantityEdited(true)
            setCheckoutError(null)
          }}
          className={inputClass}
        />
        {quantityEdited && quantityError && (
          <span className="text-xs text-destructive" role="alert">
            {quantityError}
          </span>
        )}
      </label>

      <div className="rounded-lg bg-muted p-4">
        <p className="text-xs text-muted-foreground">
          {orderedKg.toLocaleString("en-US")} kg × {taka(batch.pricePerKg)} +{" "}
          {taka(batch.deliveryCharge)} delivery
        </p>
        <p className="mt-1 text-lg font-bold text-brand-teal">
          Total {taka(total)}
        </p>
      </div>

      {soldOut && (
        <p className="text-center text-sm font-medium text-brand-orange">
          This batch is sold out.
        </p>
      )}

      <Button
        type="submit"
        disabled={soldOut || Boolean(quantityError) || submitting}
        className="h-10 w-full rounded-full bg-brand-orange px-6 font-semibold text-white hover:bg-brand-orange/90"
      >
        {soldOut
          ? "Sold Out"
          : submitting
            ? "Redirecting to payment…"
            : "Pre-order Now"}
      </Button>

      {checkoutError && (
        <p role="alert" className="text-center text-sm text-destructive">
          {checkoutError}
        </p>
      )}

      {!checkoutError && (
        <p className="text-center text-xs text-muted-foreground">
          You&apos;ll be taken to Stripe&apos;s secure page to pay {taka(total)}
          .
        </p>
      )}
    </form>
  )
}
