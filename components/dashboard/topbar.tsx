"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function Topbar() {
  const router = useRouter()
  const { data: session } = authClient.useSession()

  const displayName = session?.user?.name ?? "Account"

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-6">
      <Link
        href="/"
        className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to Home
      </Link>

      <div className="flex flex-col items-end gap-0.5">
        <span className="text-sm font-semibold text-foreground">
          {displayName}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="h-auto rounded-none px-1 text-xs text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
          Logout
        </Button>
      </div>
    </header>
  )
}
