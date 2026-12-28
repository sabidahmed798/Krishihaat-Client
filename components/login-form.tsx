"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toaster"
import { authClient } from "@/lib/auth-client"
import { dashboardPathForRole } from "@/lib/roles"

export function LoginForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        setLoading(true)

        const formData = new FormData(event.currentTarget)
        const { data, error: signInError } = await authClient.signIn.email({
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
        })

        if (signInError) {
          toast.error(signInError.message ?? "Invalid email or password")
          setLoading(false)
          return
        }

        toast.success("Welcome back.")
        router.push(dashboardPathForRole(data?.user?.role))
        router.refresh()
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          Email
        </label>
        <Input
          id="email"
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
          htmlFor="password"
          className="text-sm font-medium text-foreground"
        >
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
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
          Login
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            toast.info(
              "Google sign-in isn't available yet. Use your email and password instead."
            )
          }
          className="h-10 rounded-full px-5 font-medium"
        >
          Continue with Google
        </Button>
      </div>
    </form>
  )
}
