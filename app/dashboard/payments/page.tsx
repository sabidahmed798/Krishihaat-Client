import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Payment History · KrishiHaat",
}

export default async function PaymentHistoryPage() {
  await requireRole("user")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Payment History
      </h1>
      <p className="text-sm text-muted-foreground">
        Your payments, refunds and receipts will appear here.
      </p>
    </div>
  )
}
