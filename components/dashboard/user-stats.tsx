import { Card, CardContent } from "@/components/ui/card"

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`
const count = (value: number) => value.toLocaleString("en-US")

// The buyer's four summary cards: three plain white ones plus the
// forest-green spend card that leads with the money actually taken.
export function UserStats({
  totalOrders,
  activeOrders,
  kgPurchased,
  spent,
}: {
  totalOrders: number
  activeOrders: number
  kgPurchased: number
  spent: number
}) {
  return (
    <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      <StatCard label="Total orders" value={count(totalOrders)} />
      <StatCard
        label="Active orders"
        value={count(activeOrders)}
        caption="Confirmed or dispatched"
      />
      <StatCard label="Total kg purchased" value={`${count(kgPurchased)} kg`} />

      <Card className="border-0 bg-brand-forest py-4 ring-0">
        <CardContent className="px-4">
          <p className="text-[13px] text-white/75">Total spent</p>
          <p className="mt-1.5 font-serif text-[28px] leading-none font-bold text-brand-gold">
            {taka(spent)}
          </p>
        </CardContent>
      </Card>
    </section>
  )
}

function StatCard({
  label,
  value,
  caption,
}: {
  label: string
  value: string
  caption?: string
}) {
  return (
    <Card className="ring-brand-teal/15">
      <CardContent className="px-4">
        <p className="text-[13px] text-brand-ink/60">{label}</p>
        <p className="mt-1.5 font-serif text-[26px] leading-none font-bold text-brand-ink">
          {value}
        </p>
        {caption && (
          <p className="mt-2 text-[11px] text-brand-ink/60">{caption}</p>
        )}
      </CardContent>
    </Card>
  )
}
