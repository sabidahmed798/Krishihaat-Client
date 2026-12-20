"use client"

import { useState } from "react"
import { ArrowRight, Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function NewsletterForm() {
  const [subscribed, setSubscribed] = useState(false)

  if (subscribed) {
    return (
      <p className="flex h-9 items-center gap-2 text-sm text-white/80">
        <Check className="size-4 text-brand-green" aria-hidden="true" />
        You&apos;re on the list for season updates.
      </p>
    )
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSubscribed(true)
      }}
      className="flex max-w-sm gap-2"
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <Input
        id="newsletter-email"
        type="email"
        required
        placeholder="you@example.com"
        className="h-9 rounded-full border-white/20 bg-white/5 px-4 text-white placeholder:text-white/40 focus-visible:border-brand-orange focus-visible:ring-brand-orange/40"
      />
      <Button
        type="submit"
        size="icon-lg"
        aria-label="Subscribe"
        className="shrink-0 rounded-full bg-brand-orange text-white hover:bg-brand-orange/90"
      >
        <ArrowRight />
      </Button>
    </form>
  )
}
