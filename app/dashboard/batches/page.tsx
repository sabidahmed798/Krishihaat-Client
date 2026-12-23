import { requireRole } from "@/lib/session"

export const metadata = {
  title: "My Batches · KrishiHaat",
}

export default async function MyBatchesPage() {
  await requireRole("operator")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        My Batches
      </h1>
      <p className="text-sm text-muted-foreground">
        Harvest batches you have listed will appear here with their status and
        stock.
      </p>
    </div>
  )
}
