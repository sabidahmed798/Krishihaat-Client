import { HarvestBatchForm } from "@/components/harvest-batch-form"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Add a Harvest Batch · KrishiHaat",
}

export default async function InventoryPage() {
  await requireRole("operator")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Add a Harvest Batch
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Record the details of a new harvest so it can be tracked end to end.
        </p>
      </div>

      <HarvestBatchForm />
    </div>
  )
}
