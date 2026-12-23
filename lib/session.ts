import { redirect } from "next/navigation"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { dashboardPathForRole, normalizeRole, type UserRole } from "@/lib/roles"

export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  })
}

export async function requireAuth() {
  const session = await getCurrentSession()

  if (!session) {
    redirect("/login")
  }

  return session
}

export async function requireRole(expected: UserRole) {
  const session = await requireAuth()

  const role = normalizeRole(session.user.role)
  if (role !== expected) {
    redirect(dashboardPathForRole(role))
  }

  return session
}
