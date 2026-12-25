import Link from "next/link"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"

interface PageProps {
  searchParams: Promise<{ batchId?: string }>
}

// Stripe redirects here when the buyer backs out of Checkout. No payment is
// taken, so the page just explains that and offers a way back.
export default async function CheckoutCanceled({ searchParams }: PageProps) {
  const { batchId } = await searchParams

  const backHref = batchId
    ? `/harvest-batches/${encodeURIComponent(batchId)}`
    : "/harvest-batches"

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Payment canceled
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            You left the payment page before completing the pre-order, so no
            money was taken. Your details are still here if you&apos;d like to
            try again.
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button render={<Link href={backHref} />} className="rounded-full">
              Back to batch
            </Button>
            <Button
              render={<Link href="/harvest-batches" />}
              variant="outline"
              className="rounded-full"
            >
              Browse batches
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
