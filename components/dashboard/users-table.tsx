"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toaster"
import { cn } from "cn"

export interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  farmName: string
  isVerified: boolean
}

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-violet-100 text-violet-700",
  operator: "bg-sky-100 text-sky-700",
  user: "bg-slate-100 text-slate-600",
}

const COLUMNS = [
  "Name",
  "Email",
  "Role",
  "Farm / Group",
  "Verification",
  "Action",
] as const

// Manage Users: flip an operator's verification flag so they can create
// batches (the API blocks unverified operators).
export function UsersTable({ users }: { users: AdminUser[] }) {
  const router = useRouter()
  const [pendingId, setPendingId] = useState<string | null>(null)

  async function toggleVerification(user: AdminUser) {
    if (pendingId) return

    setPendingId(user.id)

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          isVerified: !user.isVerified,
        }),
      })

      const body = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(body?.message ?? "Could not update the user.")
      }

      toast.success(
        `${user.name} is now ${!user.isVerified ? "verified" : "unverified"}.`
      )
      router.refresh()
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Something went wrong."
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader className="bg-muted/60">
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead
                key={column}
                className="h-11 px-4 text-xs font-semibold tracking-wide uppercase"
              >
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="px-4 py-3.5 font-medium text-foreground">
                {user.name}
              </TableCell>
              <TableCell className="px-4 py-3.5 text-muted-foreground">
                {user.email}
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <Badge
                  className={cn(
                    "h-6 rounded-full px-3",
                    ROLE_BADGE[user.role] ?? ROLE_BADGE.user
                  )}
                >
                  {user.role}
                </Badge>
              </TableCell>
              <TableCell className="px-4 py-3.5 text-muted-foreground">
                {user.farmName || "—"}
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <Badge
                  className={cn(
                    "h-6 rounded-full px-3",
                    user.isVerified
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  )}
                >
                  {user.isVerified ? "Verified" : "Pending"}
                </Badge>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pendingId !== null}
                  onClick={() => toggleVerification(user)}
                  className="rounded-full"
                >
                  {pendingId === user.id
                    ? "Saving…"
                    : user.isVerified
                      ? "Unverify"
                      : "Verify"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
