"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import { GoogleIcon } from "@/components/google-icon"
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
import { authClient } from "@/lib/auth-client"
import { dashboardPathForRole, roleFromAccountType } from "@/lib/roles"

const genderOptions = ["Female", "Male", "Other"] as const
const accountTypeOptions = ["User (Buyer)", "Farmer group"] as const

export function RegisterForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // Google sign-up creates the account with the default role ("user"); the
  // browser then returns to /dashboard, which routes by role. A farmer group
  // signing up with Google can pick its role later from the profile page.
  const continueWithGoogle = async () => {
    setGoogleLoading(true)
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    })

    if (error) {
      toast.error(
        error.code === "INVALID_ORIGIN"
          ? "This address isn't trusted for sign-up. Open the site via http://localhost:3000 and try again."
          : (error.message ?? "Could not continue with Google")
      )
      setGoogleLoading(false)
    }
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        setLoading(true)

        const formData = new FormData(event.currentTarget)
        const role = roleFromAccountType(formData.get("accountType"))

        const { error: signUpError } = await authClient.signUp.email({
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
          role,
          // Stored on the account so the API's verifyOperator can copy it
          // onto batches (createBatch requires it for farmer groups).
          farmName: String(formData.get("farmName") ?? "").trim(),
        })

        if (signUpError) {
          toast.error(
            signUpError.code === "INVALID_ORIGIN"
              ? "This address isn't trusted for sign-up. Open the site via http://localhost:3000 and try again."
              : (signUpError.message ?? "Could not create your account")
          )
          setLoading(false)
          return
        }

        toast.success("Account created. Welcome to KrishiHaat!")
        router.push(dashboardPathForRole(role))
        router.refresh()
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          Full name
        </label>
        <Input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Your full name"
          className="h-10 rounded-lg px-3"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="register-email"
          className="text-sm font-medium text-foreground"
        >
          Email
        </label>
        <Input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="h-10 rounded-lg px-3"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="register-password"
          className="text-sm font-medium text-foreground"
        >
          Password
        </label>
        <Input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          className="h-10 rounded-lg px-3"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Gender</label>
          <Select name="gender">
            <SelectTrigger className="h-10 w-full rounded-lg px-3">
              <SelectValue placeholder="Select a gender" />
            </SelectTrigger>
            <SelectContent>
              {genderOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">
            Account type
          </label>
          <Select name="accountType" defaultValue="User (Buyer)">
            <SelectTrigger className="h-10 w-full rounded-lg px-3">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {accountTypeOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="farm" className="text-sm font-medium text-foreground">
          Farm/group name
        </label>
        <Input
          id="farm"
          name="farmName"
          type="text"
          autoComplete="organization"
          placeholder="Leave blank if you're a buyer"
          className="h-10 rounded-lg px-3"
        />
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={loading}
          className="h-10 rounded-full bg-brand-teal px-6 font-medium text-white hover:bg-brand-teal/90"
        >
          {loading && (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          )}
          Register
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={googleLoading}
          onClick={continueWithGoogle}
          className="h-10 rounded-full px-5 font-medium"
        >
          {googleLoading ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <GoogleIcon className="size-4" />
          )}
          Continue with Google
        </Button>
      </div>
    </form>
  )
}
