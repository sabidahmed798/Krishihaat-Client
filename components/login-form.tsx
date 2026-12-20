"use client"

import { useState } from "react"
import { LoaderCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function LoginForm() {
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setLoading(true)
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="text-sm font-medium text-foreground"
        >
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
          {loading && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          Login
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={googleLoading}
          onClick={() => setGoogleLoading(true)}
          className="h-10 rounded-full px-5 font-medium"
        >
          {googleLoading && (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          )}
          Continue with Google
        </Button>
      </div>
    </form>
  )
}
