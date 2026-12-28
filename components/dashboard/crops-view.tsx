"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { Badge } from "@/components/ui/badge"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CATEGORIES } from "@/lib/batches"
import { cn } from "cn"

export interface AdminCrop {
  id: string
  name: string
  category: string
  season: string
  isActive: boolean
}

const COLUMNS = ["Crop", "Category", "Season", "Status", "Actions"] as const

// Soft pills: mint for active, rose for inactive — the design's colours.
const STATUS_BADGE = {
  active: "bg-[#d3ecea] text-[#166b66]",
  inactive: "bg-[#fbe2de] text-[#a33a2c]",
}

type FormState = { mode: "add" } | { mode: "edit"; crop: AdminCrop }

// Manage Crops: the master crop list with add / edit / activate / delete.
// The form is an inline panel so the table never leaves the screen.
export function CropsView({ crops }: { crops: AdminCrop[] }) {
  const router = useRouter()

  const [form, setForm] = useState<FormState | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  // Row currently being toggled or deleted.
  const [pendingId, setPendingId] = useState<string | null>(null)
  // First click arms the delete, second click confirms it.
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  const busy = saving || pendingId !== null

  function openAdd() {
    setForm({ mode: "add" })
    setFormError(null)
    setConfirmingId(null)
  }

  function openEdit(crop: AdminCrop) {
    setForm({ mode: "edit", crop })
    setFormError(null)
    setConfirmingId(null)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !form) return

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get("name") ?? "").trim()
    const category = String(formData.get("category") ?? "")
    const season = String(formData.get("season") ?? "").trim()

    if (!name) {
      setFormError("Enter a crop name.")
      return
    }
    if (!category) {
      setFormError("Choose a category.")
      return
    }

    setSaving(true)
    setFormError(null)

    try {
      const response = await fetch("/api/admin/crops", {
        method: form.mode === "add" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          form.mode === "add"
            ? { name, category, season }
            : { id: form.crop.id, name, category, season }
        ),
      })

      const body = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(body?.message ?? "Could not save the crop.")
      }

      toast.success(
        form.mode === "add" ? `${name} added.` : `${name} updated.`
      )
      setForm(null)
      router.refresh()
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : "Something went wrong."
      )
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(crop: AdminCrop) {
    if (busy) return

    setPendingId(crop.id)

    try {
      const response = await fetch("/api/admin/crops", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: crop.id, isActive: !crop.isActive }),
      })

      const body = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(body?.message ?? "Could not update the crop.")
      }

      toast.success(
        `${crop.name} is now ${crop.isActive ? "inactive" : "active"}.`
      )
      router.refresh()
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Something went wrong."
      )
    } finally {
      setPendingId(null)
    }
  }

  async function removeCrop(crop: AdminCrop) {
    if (busy) return

    // Two-step confirm: the first click arms the button.
    if (confirmingId !== crop.id) {
      setConfirmingId(crop.id)
      return
    }

    setPendingId(crop.id)

    try {
      const response = await fetch("/api/admin/crops", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: crop.id }),
      })

      const body = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(body?.message ?? "Could not delete the crop.")
      }

      toast.success(`${crop.name} deleted.`)
      setConfirmingId(null)
      router.refresh()
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Something went wrong."
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-brand-ink">
          Manage Crops
        </h1>
        <Button
          type="button"
          disabled={busy}
          onClick={openAdd}
          className="h-9 shrink-0 bg-brand-teal px-4 text-white hover:bg-brand-teal-soft"
        >
          Add Crop
        </Button>
      </div>

      {/* Keyed so switching between add and edit remounts the defaults. */}
      {form && (
        <div
          key={form.mode === "edit" ? form.crop.id : "add"}
          className="rounded-2xl border border-[#e2e6d6] bg-card p-5"
        >
          <h2 className="font-serif text-lg font-semibold text-brand-ink">
            {form.mode === "add" ? "Add crop" : `Edit ${form.crop.name}`}
          </h2>

          <form onSubmit={save} className="mt-4 flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="crop-name"
                  className="text-sm font-medium text-brand-ink"
                >
                  Crop name
                </label>
                <Input
                  id="crop-name"
                  name="name"
                  defaultValue={form.mode === "edit" ? form.crop.name : ""}
                  placeholder="Himsagar Mango"
                  maxLength={80}
                  className="h-9"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-brand-ink">
                  Category
                </label>
                <Select
                  name="category"
                  defaultValue={
                    form.mode === "edit" ? form.crop.category : undefined
                  }
                >
                  <SelectTrigger className="h-9 w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="crop-season"
                  className="text-sm font-medium text-brand-ink"
                >
                  Season
                </label>
                <Input
                  id="crop-season"
                  name="season"
                  defaultValue={form.mode === "edit" ? form.crop.season : ""}
                  placeholder="May to July"
                  maxLength={60}
                  className="h-9"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="min-w-0 text-sm text-destructive" role="alert">
                {formError ?? ""}
              </p>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-full bg-brand-teal px-5 text-white hover:bg-brand-teal-soft"
                >
                  {saving ? "Saving…" : "Save"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => {
                    setForm(null)
                    setFormError(null)
                  }}
                  className="h-9 rounded-full px-5"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}

      {crops.length === 0 ? (
        <div className="rounded-2xl border border-[#e2e6d6] bg-card px-6 py-14 text-center">
          <p className="text-sm font-medium text-foreground">No crops yet.</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Add the first crop to let operators build harvest batches from it.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#e2e6d6] bg-card">
          <Table>
            <TableHeader className="bg-brand-sage">
              <TableRow className="border-[#e2e6d6] hover:bg-transparent">
                {COLUMNS.map((column) => (
                  <TableHead
                    key={column}
                    className="h-11 px-5 text-xs font-medium tracking-wide text-brand-moss uppercase"
                  >
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {crops.map((crop) => (
                <TableRow key={crop.id} className="border-[#eef0e6]">
                  <TableCell className="px-5 py-4 text-[15px] font-medium text-foreground">
                    {crop.name}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                    {crop.category}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                    {crop.season || "—"}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <Badge
                      className={cn(
                        "h-7 rounded-full px-3 text-xs font-medium",
                        crop.isActive ? STATUS_BADGE.active : STATUS_BADGE.inactive
                      )}
                    >
                      {crop.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => openEdit(crop)}
                        className="h-8 rounded-full px-3.5 text-[13px]"
                      >
                        Edit
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        disabled={busy}
                        onClick={() => toggleActive(crop)}
                        className={cn(
                          "h-8 rounded-full px-3.5 text-[13px] text-white",
                          crop.isActive
                            ? "bg-brand-orange hover:bg-brand-orange/90"
                            : "bg-brand-teal hover:bg-brand-teal-soft"
                        )}
                      >
                        {pendingId === crop.id
                          ? "Saving…"
                          : crop.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </Button>

                      <Button
                        type="button"
                        variant={
                          confirmingId === crop.id ? "destructive" : "outline"
                        }
                        size="sm"
                        disabled={busy}
                        onClick={() => removeCrop(crop)}
                        className="h-8 rounded-full px-3.5 text-[13px]"
                      >
                        {pendingId === crop.id && confirmingId === crop.id
                          ? "Deleting…"
                          : confirmingId === crop.id
                            ? "Confirm?"
                            : "Delete"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
