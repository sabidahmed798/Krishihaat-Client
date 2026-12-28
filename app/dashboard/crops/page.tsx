import Link from "next/link"

import { CropsView, type AdminCrop } from "@/components/dashboard/crops-view"
import { Button } from "@/components/ui/button"
import { getDb } from "@/lib/mongodb"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Manage Crops · KrishiHaat",
}

// Shape of one crop as the Express API's model writes it (crop.model.ts).
interface CropDoc {
  name?: string
  category?: string
  season?: string
  isActive?: boolean
}

// Admin view of the master crop list — both active and inactive crops
// (the public /api/crops only returns active ones), so this reads the
// collection directly, same pattern as Manage Users / All Batches.
export default async function ManageCropsPage() {
  await requireRole("admin")

  let crops: AdminCrop[] = []
  let loadError: string | null = null

  try {
    const db = await getDb()
    const docs = await db
      .collection<CropDoc>("crops")
      .find({}, { projection: { name: 1, category: 1, season: 1, isActive: 1 } })
      .sort({ name: 1 })
      .toArray()

    crops = docs.map((doc) => ({
      id: String(doc._id),
      name: doc.name || "Unnamed crop",
      category: doc.category || "",
      season: doc.season || "",
      isActive: doc.isActive !== false,
    }))
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load crops."
  }

  if (loadError) {
    return (
      <div className="flex w-full flex-col gap-6">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-brand-ink">
          Manage Crops
        </h1>
        <div
          role="alert"
          className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-14 text-center"
        >
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t load the crops.
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {loadError}
          </p>
          <Button
            render={<Link href="/dashboard/crops" />}
            className="mt-5 rounded-full"
          >
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return <CropsView crops={crops} />
}
