import { requireAuth } from "@/lib/session"

export default async function ProductsPage() {
  await requireAuth()

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Product Details
      </h1>
      <p className="text-sm text-muted-foreground">
        Details of your listed products will appear here.
      </p>
    </div>
  )
}
