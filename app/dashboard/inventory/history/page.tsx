import { requireAuth } from "@/lib/session"

export default async function InventoryHistoryPage() {
  await requireAuth()

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Inventory History
      </h1>
      <p className="text-sm text-muted-foreground">
        A history of inventory changes and past harvest batches will appear
        here.
      </p>
    </div>
  )
}
