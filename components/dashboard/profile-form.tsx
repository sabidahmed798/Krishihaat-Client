"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toaster"
import { authClient } from "@/lib/auth-client"
import { CATEGORIES, DISTRICTS } from "@/lib/batches"
import { cn } from "cn"

const LANGUAGES = ["Bangla", "English"]

const inputClass = "h-10 rounded-lg px-3"

// The trigger keeps its own data-[size] height rule, so min-height is what
// brings it in line with the text inputs beside it.
const triggerClass =
  "min-h-10 w-full justify-between rounded-lg px-3 font-normal"

export interface ProfileValues {
  name: string
  email: string
  phone: string
  district: string
  upazila: string
  language: string
  preferredCrop: string
  farmName: string
}

interface SelectFieldProps {
  label: string
  value: string
  placeholder: string
  options: readonly string[]
  onChange: (value: string) => void
}

function SelectField({
  label,
  value,
  placeholder,
  options,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <Select
        value={value || null}
        onValueChange={(next) => onChange(next ?? "")}
      >
        <SelectTrigger aria-label={label} className={triggerClass}>
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || placeholder}
          </span>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

interface TextFieldProps {
  id: string
  label: string
  value: string
  type?: string
  autoComplete?: string
  placeholder?: string
  readOnly?: boolean
  onChange: (value: string) => void
}

function TextField({
  id,
  label,
  value,
  type = "text",
  autoComplete,
  placeholder,
  readOnly,
  onChange,
}: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        readOnly={readOnly}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          inputClass,
          readOnly && "bg-muted/50 text-muted-foreground"
        )}
      />
    </div>
  )
}

// The My Profile form: two columns of account details over a Save changes
// action. Saving goes through better-auth, so the page re-reads the session
// afterwards to show what was stored.
export function ProfileForm({
  initialValues,
}: {
  initialValues: ProfileValues
}) {
  const router = useRouter()

  const [values, setValues] = React.useState<ProfileValues>(initialValues)
  const [saving, setSaving] = React.useState(false)

  const update = (key: keyof ProfileValues) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    setSaving(true)

    const { error } = await authClient.updateUser({
      name: values.name,
      phone: values.phone,
      district: values.district,
      upazila: values.upazila,
      language: values.language,
      preferredCrop: values.preferredCrop,
      farmName: values.farmName,
    })

    if (error) {
      toast.error(
        error.message || "Could not save your profile. Please try again."
      )
      setSaving(false)
      return
    }

    toast.success("Profile saved.")
    setSaving(false)
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2"
    >
      <TextField
        id="profile-name"
        label="Name"
        value={values.name}
        autoComplete="name"
        onChange={update("name")}
      />
      <TextField
        id="profile-phone"
        label="Phone Number"
        type="tel"
        autoComplete="tel"
        placeholder="01700000000"
        value={values.phone}
        onChange={update("phone")}
      />

      <SelectField
        label="District"
        value={values.district}
        placeholder="Select district"
        options={DISTRICTS}
        onChange={update("district")}
      />
      <TextField
        id="profile-upazila"
        label="Upazila"
        placeholder="Type your upazila"
        value={values.upazila}
        onChange={update("upazila")}
      />

      <SelectField
        label="Language"
        value={values.language}
        placeholder="Select language"
        options={LANGUAGES}
        onChange={update("language")}
      />
      <SelectField
        label="Preferred crop"
        value={values.preferredCrop}
        placeholder="Select crop"
        options={CATEGORIES}
        onChange={update("preferredCrop")}
      />

      <TextField
        id="profile-email"
        label="Email address"
        type="email"
        autoComplete="email"
        value={values.email}
        readOnly
        onChange={() => undefined}
      />
      <TextField
        id="profile-farm"
        label="Farm / group name"
        placeholder="e.g. Satvik Mango Growers"
        value={values.farmName}
        onChange={update("farmName")}
      />

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button
          type="submit"
          size="lg"
          disabled={saving}
          className="bg-brand-teal px-4 text-white hover:bg-brand-teal-soft"
        >
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
