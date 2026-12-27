"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toaster"
import { API_BASE_URL, DISTRICTS } from "@/lib/batches"
import { cn } from "cn"

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </label>
  )
}

const inputClass = "h-10 rounded-lg px-3"

interface CropOption {
  _id: string
  name: string
  category: string
}

// Form values are strings so they can seed the inputs directly (edit mode).
export interface BatchFormValues {
  cropId: string
  title: string
  description: string
  image: string
  district: string
  /** ISO date; the date input only shows the YYYY-MM-DD part. */
  harvestDate: string
  totalKg: string
  pricePerKg: string
  minOrderKg: string
  deliveryCharge: string
}

export const EMPTY_BATCH_VALUES: BatchFormValues = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "",
  deliveryCharge: "",
}

// Earliest harvest date the API accepts is tomorrow (it validates future dates).
const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10)

interface HarvestBatchFormProps {
  mode?: "create" | "edit"
  batchId?: string
  initialValues?: Partial<BatchFormValues>
}

// Add / Edit a harvest batch. Reads the crop list from the API's public
// /api/crops endpoint and submits through the operator proxy routes, which
// attach the Bearer token server-side. API validation messages (missing farm
// name, awaiting verification, future harvest date…) surface inline.
export function HarvestBatchForm({
  mode = "create",
  batchId,
  initialValues,
}: HarvestBatchFormProps) {
  const router = useRouter()
  const values = { ...EMPTY_BATCH_VALUES, ...initialValues }

  const [crops, setCrops] = useState<CropOption[] | null>(null)
  const [cropsError, setCropsError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${API_BASE_URL}/api/crops`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Crops could not be loaded.")
        const body = (await response.json()) as {
          success?: boolean
          data?: CropOption[]
        }
        if (!body.success || !body.data)
          throw new Error("Crops could not be loaded.")
        setCrops(body.data)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setCrops([])
        setCropsError(
          error instanceof Error && error.message
            ? error.message
            : "Crops could not be loaded."
        )
      })

    return () => controller.abort()
  }, [])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    setSaving(true)

    const formData = new FormData(event.currentTarget)

    const payload = {
      cropId: String(formData.get("cropId") ?? ""),
      title: String(formData.get("title") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      image: String(formData.get("image") ?? "").trim(),
      district: String(formData.get("district") ?? ""),
      harvestDate: String(formData.get("harvestDate") ?? ""),
      totalKg: Number(formData.get("totalKg")),
      pricePerKg: Number(formData.get("pricePerKg")),
      minOrderKg: Number(formData.get("minOrderKg")),
      deliveryCharge: Number(formData.get("deliveryCharge")),
    }

    try {
      const isEdit = mode === "edit" && batchId
      const response = await fetch(
        isEdit
          ? `/api/operator/batches/${encodeURIComponent(batchId)}`
          : "/api/operator/batches",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      )

      const body = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(body?.message ?? "Could not save the batch.")
      }

      toast.success(isEdit ? "Batch updated." : "Batch created.")

      // Land on My Batches, where the new/updated row shows up.
      router.push("/dashboard/batches")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Could not save the batch."
      )
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Crop">
          {crops === null ? (
            <Input
              disabled
              readOnly
              value="Loading crops…"
              className={inputClass}
            />
          ) : crops.length === 0 ? (
            <Input
              disabled
              readOnly
              value={cropsError ?? "No active crops available."}
              className={inputClass}
            />
          ) : (
            <Select name="cropId" defaultValue={values.cropId || undefined}>
              <SelectTrigger className={cn(inputClass, "w-full")}>
                <SelectValue placeholder="Select a crop" />
              </SelectTrigger>
              <SelectContent>
                {crops.map((crop) => (
                  <SelectItem key={crop._id} value={crop._id}>
                    {crop.name} ({crop.category})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </Field>

        <Field label="District">
          <Select name="district" defaultValue={values.district || undefined}>
            <SelectTrigger className={cn(inputClass, "w-full")}>
              <SelectValue placeholder="Select district" />
            </SelectTrigger>
            <SelectContent>
              {DISTRICTS.map((district) => (
                <SelectItem key={district} value={district}>
                  {district}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Title" className="md:col-span-2">
          <Input
            name="title"
            required
            defaultValue={values.title}
            placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
            className={inputClass}
          />
        </Field>

        <Field label="Description" className="md:col-span-2">
          <textarea
            name="description"
            rows={4}
            required
            defaultValue={values.description}
            placeholder="Where it was grown, how it was picked, what makes this lot special…"
            className="w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
          />
        </Field>

        <Field label="Image URL" className="md:col-span-2">
          <Input
            name="image"
            type="url"
            required
            defaultValue={values.image}
            placeholder="https://example.com/harvest.jpg"
            className={inputClass}
          />
        </Field>

        <Field label="Harvest date">
          <Input
            name="harvestDate"
            type="date"
            required
            min={tomorrow}
            defaultValue={values.harvestDate.slice(0, 10)}
            className={inputClass}
          />
        </Field>

        <Field label="Total kg">
          <Input
            name="totalKg"
            type="number"
            required
            min={1}
            step="1"
            defaultValue={values.totalKg}
            placeholder="e.g. 2000"
            className={inputClass}
          />
        </Field>

        <Field label="Price per kg (৳)">
          <Input
            name="pricePerKg"
            type="number"
            required
            min={1}
            step="1"
            defaultValue={values.pricePerKg}
            placeholder="e.g. 240"
            className={inputClass}
          />
        </Field>

        <Field label="Minimum order (kg)">
          <Input
            name="minOrderKg"
            type="number"
            required
            min={1}
            step="1"
            defaultValue={values.minOrderKg}
            placeholder="e.g. 10"
            className={inputClass}
          />
        </Field>

        <Field label="Delivery charge (৳)">
          <Input
            name="deliveryCharge"
            type="number"
            required
            min={0}
            step="1"
            defaultValue={values.deliveryCharge}
            placeholder="e.g. 120"
            className={inputClass}
          />
        </Field>
      </div>

      {mode === "edit" && (
        <p className="text-xs text-muted-foreground">
          Only open batches can be edited. Once dispatched or delivered, the
          details are locked.
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button
          type="submit"
          disabled={saving || crops === null}
          className="h-10 bg-brand-teal px-6 text-white hover:bg-brand-teal/90"
        >
          {saving
            ? "Saving…"
            : mode === "edit"
              ? "Save changes"
              : "Create Item"}
        </Button>
      </div>
    </form>
  )
}
