"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, LayoutDashboard, LogOut, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { dashboardPathForRole, normalizeRole, roleLabel } from "@/lib/roles"

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) return "U"

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase()
}

export function UserMenu() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return null
  }

  if (!session) {
    return (
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="outline"
          size="lg"
          render={<Link href="/login" />}
          className="rounded-lg px-4 font-medium"
        >
          Login
        </Button>
        <Button
          size="lg"
          render={<Link href="/register" />}
          className="rounded-lg bg-brand-ink px-4 font-medium text-white hover:bg-brand-ink/90"
        >
          Register
        </Button>
      </div>
    )
  }

  const displayName = session.user.name || session.user.email || "Account"
  const role = normalizeRole(session.user.role)
  const homeHref = dashboardPathForRole(role)

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-muted">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-full bg-brand-green/10 text-xs font-semibold text-brand-green"
        >
          {initials(displayName)}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
          {displayName}
        </span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-foreground">
            {displayName}
          </span>
          <span className="rounded-md bg-brand-green/10 px-2 py-0.5 text-xs font-medium text-brand-green">
            {roleLabel(role)}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href={homeHref} />}>
          <LayoutDashboard className="size-4" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
          <User className="size-4" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="size-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
