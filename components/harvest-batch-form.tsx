"use client"

import { useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </label>
  )
}

const inputClass = "h-10 rounded-lg px-3"

export function HarvestBatchForm() {
  const [created, setCreated] = useState(false)

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        setCreated(true)
      }}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Crop">
          <Input
            name="crop"
            placeholder="e.g. Wheat"
            required
            className={inputClass}
          />
        </Field>
        <Field label="Date">
          <Input name="date" type="date" required className={inputClass} />
        </Field>
        <Field label="Grade">
          <Input
            name="grade"
            placeholder="e.g. A"
            required
            className={inputClass}
          />
        </Field>
        <Field label="Location">
          <Input
            name="location"
            placeholder="e.g. Field 12, Punjab"
            required
            className={inputClass}
          />
        </Field>
        <Field label="Tracking">
          <Input
            name="tracking"
            placeholder="e.g. TRK-2026-0142"
            className={inputClass}
          />
        </Field>
        <Field label="Farming zone">
          <Input
            name="farmingZone"
            placeholder="e.g. North Zone"
            className={inputClass}
          />
        </Field>
        <Field label="Harvest cycle ID">
          <Input
            name="harvestCycleId"
            placeholder="e.g. HC-0087"
            className={inputClass}
          />
        </Field>
        <Field label="Harvest weight">
          <Input
            name="harvestWeight"
            type="number"
            min={0}
            step="0.01"
            placeholder="e.g. 1250"
            className={inputClass}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Image URL">
            <Input
              name="imageUrl"
              type="url"
              placeholder="https://example.com/harvest.jpg"
              className={inputClass}
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Deviation notes">
            <textarea
              name="deviationNotes"
              rows={4}
              placeholder="Any deviations from the standard harvest process…"
              className="w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
            />
          </Field>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {created && (
          <span className="text-sm text-brand-green" role="status">
            Harvest batch created.
          </span>
        )}
        <Button
          type="submit"
          className="h-10 bg-brand-teal px-6 text-white hover:bg-brand-teal/90"
        >
          Create Item
        </Button>
      </div>
    </form>
  )
}
