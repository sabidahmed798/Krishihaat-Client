import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Manage Users · KrishiHaat",
}

export default async function ManageUsersPage() {
  await requireRole("admin")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Manage Users
      </h1>
      <p className="text-sm text-muted-foreground">
        Review buyer, operator and admin accounts from here.
      </p>
    </div>
  )
}
