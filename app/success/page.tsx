import Link from "next/link"
import { redirect } from "next/navigation"
import { CheckIcon } from "lucide-react"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { stripe } from "@/lib/stripe"

interface PageProps {
  searchParams: Promise<{ session_id?: string }>
}

const formatAmount = (amount: number | null, currency: string | null) =>
  `${(currency ?? "bdt").toUpperCase()} ${(amount ?? 0).toLocaleString(
    "en-US",
    {
      minimumFractionDigits: 2,
    }
  )}`

export default async function Success({ searchParams }: PageProps) {
  const { session_id } = await searchParams

  if (!session_id) redirect("/")

  let session
  try {
    session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    })
  } catch {
    redirect("/")
  }

  if (session.status === "open") redirect("/")
  if (session.status !== "complete") redirect("/")

  const batchId = session.metadata?.batchId
  const quantityKg = session.metadata?.quantityKg

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <section
          id="success"
          className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
            <CheckIcon aria-hidden="true" className="h-7 w-7" />
          </span>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            Pre-order confirmed
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Thank you! A confirmation will be sent to{" "}
            {session.customer_details?.email ?? "your email"}. We&apos;ll
            contact you at {session.metadata?.phone} before dispatch.
          </p>

          <dl className="mt-6 divide-y divide-border rounded-xl border border-border bg-muted/40 text-left">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-sm text-muted-foreground">Amount paid</dt>
              <dd className="text-sm font-semibold text-foreground">
                {formatAmount(session.amount_total, session.currency)}
              </dd>
            </div>
            {quantityKg && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-muted-foreground">Quantity</dt>
                <dd className="text-sm font-semibold text-foreground">
                  {Number(quantityKg).toLocaleString("en-US")} kg
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-sm text-muted-foreground">Payment</dt>
              <dd className="text-sm font-semibold text-brand-green">
                {session.payment_status === "paid" ? "Paid" : "Processing"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            {batchId && (
              <Button
                render={<Link href={`/harvest-batches/${batchId}`} />}
                className="rounded-full"
              >
                View batch
              </Button>
            )}
            <Button
              render={<Link href="/harvest-batches" />}
              variant="outline"
              className="rounded-full"
            >
              Browse more batches
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
