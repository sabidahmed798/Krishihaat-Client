import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import {
  HarvestBatchForm,
  type BatchFormValues,
} from "@/components/harvest-batch-form"
import { Button } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/operator-api"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Edit Batch · KrishiHaat",
}

// Shape of one batch as the Express API returns it (batch.model.ts).
interface ApiBatch {
  _id: string
  cropId: string
  title: string
  description: string
  image: string
  district: string
  harvestDate: string
  totalKg: number
  pricePerKg: number
  minOrderKg: number
  deliveryCharge: number
  operatorEmail: string
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditBatchPage({ params }: PageProps) {
  const session = await requireRole("operator")
  const { id } = await params

  let batch: ApiBatch | null = null
  let loadError: string | null = null

  try {
    batch = await apiFetch<ApiBatch>(`/batches/${encodeURIComponent(id)}`)
  } catch (error) {
    // Unknown id and other operators' batches both answer 404.
    if (error instanceof ApiError && error.status === 404) notFound()
    loadError =
      error instanceof Error ? error.message : "Failed to load the batch."
  }

  // The API returns any batch publicly — only the owner may edit it.
  if (batch && batch.operatorEmail !== session.user.email) notFound()

  if (loadError || !batch) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <BackLink />
        <div
          role="alert"
          className="rounded-xl border border-border bg-card px-6 py-14 text-center"
        >
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t load this batch.
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {loadError}
          </p>
          <Button
            render={<Link href="/dashboard/batches" />}
            className="mt-5 rounded-full"
          >
            Back to My Batches
          </Button>
        </div>
      </div>
    )
  }

  const initialValues: Partial<BatchFormValues> = {
    cropId: String(batch.cropId),
    title: batch.title,
    description: batch.description,
    image: batch.image,
    district: batch.district,
    harvestDate: batch.harvestDate,
    totalKg: String(batch.totalKg),
    pricePerKg: String(batch.pricePerKg),
    minOrderKg: String(batch.minOrderKg),
    deliveryCharge: String(batch.deliveryCharge),
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <BackLink />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Edit Batch
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{batch.title}</p>
      </div>

      <HarvestBatchForm
        mode="edit"
        batchId={id}
        initialValues={initialValues}
      />
    </div>
  )
}

function BackLink() {
  return (
    <Link
      href="/dashboard/batches"
      className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon aria-hidden="true" />
      Back to My Batches
    </Link>
  )
}
