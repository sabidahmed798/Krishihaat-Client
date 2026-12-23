import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Operator Dashboard · KrishiHaat",
}

export default async function OperatorDashboardPage() {
  await requireRole("operator")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Operator Dashboard
      </h1>
      <p className="text-sm text-muted-foreground">
        Manage harvest batches, inventory and listings for your farmer group
        from here.
      </p>
    </div>
  )
}
