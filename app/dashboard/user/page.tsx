import { requireRole } from "@/lib/session"

export const metadata = {
  title: "User Dashboard · KrishiHaat",
}

export default async function UserDashboardPage() {
  await requireRole("user")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        User Dashboard
      </h1>
      <p className="text-sm text-muted-foreground">
        Browse upcoming harvests, track pre-orders and manage your buyer account
        from here.
      </p>
    </div>
  )
}
