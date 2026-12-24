import { requireRole } from "@/lib/session"

export const metadata = {
  title: "All Batches · KrishiHaat",
}

export default async function AllBatchesPage() {
  await requireRole("admin")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        All Batches
      </h1>
      <p className="text-sm text-muted-foreground">
        Every harvest batch listed on the marketplace, from all operator groups.
      </p>
    </div>
  )
}
