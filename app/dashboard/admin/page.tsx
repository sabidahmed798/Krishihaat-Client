import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Admin Dashboard · KrishiHaat",
}

export default async function AdminDashboardPage() {
  await requireRole("admin")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Admin Dashboard
      </h1>
      <p className="text-sm text-muted-foreground">
        Oversee users, operators and marketplace operations from here.
      </p>
    </div>
  )
}
