import { redirect } from "next/navigation"

import { dashboardPathForRole } from "@/lib/roles"
import { getCurrentSession } from "@/lib/session"

export default async function DashboardPage() {
  const session = await getCurrentSession()

  if (!session) {
    redirect("/login")
  }

  redirect(dashboardPathForRole(session.user.role))
}
