import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Manage Crops · KrishiHaat",
}

export default async function ManageCropsPage() {
  await requireRole("admin")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Manage Crops
      </h1>
      <p className="text-sm text-muted-foreground">
        Add and edit the crops offered across the marketplace.
      </p>
    </div>
  )
}
