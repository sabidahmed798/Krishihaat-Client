"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { ChevronDown, LayoutDashboard, LogOut, User } from "lucide-react"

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

const breadcrumbs = [
  { href: "/dashboard/inventory/history", label: "Inventory History" },
  { href: "/dashboard/inventory", label: "Add New Batch" },
  { href: "/dashboard/products", label: "Product Details" },
  { href: "/dashboard/all-batches", label: "All Batches" },
  { href: "/dashboard/transactions", label: "Transactions" },
  { href: "/dashboard/profile", label: "My Profile" },
  { href: "/dashboard/orders", label: "My Orders" },
  { href: "/dashboard/payments", label: "Payment History" },
  { href: "/dashboard/batches", label: "My Batches" },
  { href: "/dashboard/crops", label: "Manage Crops" },
  { href: "/dashboard/users", label: "Manage Users" },
  { href: "/dashboard/user", label: "Overview" },
  { href: "/dashboard/operator", label: "Overview" },
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard", label: "Dashboard" },
] as const

export function Topbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session } = authClient.useSession()

  const breadcrumb =
    breadcrumbs
      .filter(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
      )
      .sort((a, b) => b.href.length - a.href.length)[0]?.label ?? "Dashboard"

  const displayName = session?.user?.name ?? "Account"
  const role = normalizeRole(session?.user?.role)
  const homeHref = dashboardPathForRole(role)

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        {breadcrumb}
      </nav>

      <DropdownMenu>
        <DropdownMenuTrigger className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors hover:bg-muted data-popup-open:bg-muted">
          {displayName}
          <span className="rounded-md bg-brand-green/10 px-2 py-0.5 text-xs font-medium text-brand-green">
            {roleLabel(role)}
          </span>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel className="text-muted-foreground">
            {displayName}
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
    </header>
  )
}
