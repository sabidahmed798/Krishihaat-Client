import { UsersTable, type AdminUser } from "@/components/dashboard/users-table"
import { getDb } from "@/lib/mongodb"
import { requireRole } from "@/lib/session"

export const metadata = {
  title: "Manage Users · KrishiHaat",
}

interface UserDoc {
  name?: string
  email?: string
  role?: string
  farmName?: string
  isVerified?: boolean
}

export default async function ManageUsersPage() {
  await requireRole("admin")

  const db = await getDb()
  const docs = await db
    .collection<UserDoc>("user")
    .find(
      {},
      { projection: { name: 1, email: 1, role: 1, farmName: 1, isVerified: 1 } }
    )
    .sort({ createdAt: -1 })
    .toArray()

  const users: AdminUser[] = docs.map((doc) => ({
    id: String(doc._id),
    name: doc.name || doc.email || "Unnamed",
    email: doc.email ?? "",
    role: doc.role ?? "user",
    farmName: doc.farmName ?? "",
    isVerified: doc.isVerified === true,
  }))

  return (
    <div className="flex w-full flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verify farmer groups before they can list harvest batches. Verified
          operators can create, edit and dispatch their own batches.
        </p>
      </div>

      {users.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
          <p className="text-sm font-medium text-foreground">No users yet.</p>
        </div>
      ) : (
        <UsersTable users={users} />
      )}
    </div>
  )
}
