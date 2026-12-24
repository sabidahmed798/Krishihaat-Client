"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "cn"
import { authClient } from "@/lib/auth-client"
import { dashboardPathForRole, normalizeRole, type UserRole } from "@/lib/roles"

const userNavItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/orders", label: "My Orders" },
  { href: "/dashboard/payments", label: "Payment History" },
  { href: "/dashboard/profile", label: "My Profile" },
] as const

const operatorNavItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/inventory", label: "Add New Batch" },
  { href: "/dashboard/batches", label: "My Batches" },
  { href: "/dashboard/profile", label: "My Profile" },
] as const

const adminNavItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/crops", label: "Manage Crops" },
  { href: "/dashboard/users", label: "Manage Users" },
  { href: "/dashboard/all-batches", label: "All Batches" },
  { href: "/dashboard/transactions", label: "Transactions" },
  { href: "/dashboard/profile", label: "My Profile" },
] as const

type NavItem = { href: string; label: string }

function navItemsForRole(role: UserRole): readonly NavItem[] {
  if (role === "operator") return operatorNavItems
  if (role === "admin") return adminNavItems
  return userNavItems
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  const role = normalizeRole(session?.user?.role)
  const homeHref = dashboardPathForRole(role)

  const items = navItemsForRole(role).map((item) =>
    item.href === "/dashboard" ? { ...item, href: homeHref } : item
  )

  const activeHref = items
    .map((item) => item.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0]

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-brand-teal text-white">
      <div className="px-5 py-4">
        <span className="text-base font-bold tracking-tight">Dashboard</span>
      </div>

      <nav className="flex flex-col gap-1 px-3 pb-4" aria-label="Dashboard">
        {!isPending &&
          items.map((item) => {
            const isActive = item.href === activeHref
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-white font-medium text-brand-ink"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            )
          })}
      </nav>
    </aside>
  )
}
