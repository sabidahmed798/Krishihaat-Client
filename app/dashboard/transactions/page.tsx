import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Transactions · KrishiHaat",
}

export default async function TransactionsPage() {
  await requireRole("admin")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Transactions
      </h1>
      <p className="text-sm text-muted-foreground">
        Payments and payouts across the marketplace will appear here.
      </p>
    </div>
  )
}
