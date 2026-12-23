import { requireAuth } from "@/lib/session"

export default async function ProfilePage() {
  await requireAuth()

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Profile
      </h1>
      <p className="text-sm text-muted-foreground">
        Your account details and preferences will appear here.
      </p>
    </div>
  )
}
