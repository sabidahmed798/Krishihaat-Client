const taka = (value: number) => `৳${value.toLocaleString("en-US")}`
const count = (value: number) => value.toLocaleString("en-US")

// The four summary cards: three plain white ones plus the forest-green
// revenue card that leads with the money actually received.
export function OverviewStats({
  totalBatches,
  openBatches,
  kgSold,
  revenue,
}: {
  totalBatches: number
  openBatches: number
  kgSold: number
  revenue: number
}) {
  return (
    <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      <StatCard label="Total batches" value={count(totalBatches)} />
      <StatCard label="Open batches" value={count(openBatches)} />
      <StatCard label="Total kg sold" value={`${count(kgSold)} kg`} />

      <div className="rounded-2xl bg-brand-forest p-4">
        <p className="text-[13px] text-white/75">Total revenue</p>
        <p className="mt-1.5 font-serif text-[28px] leading-none font-bold text-brand-gold">
          {taka(revenue)}
        </p>
        <p className="mt-2 text-[11px] leading-snug text-white/70">
          Valid payments, minus refunds pending
        </p>
      </div>
    </section>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-brand-teal/15 bg-white p-4">
      <p className="text-[13px] text-brand-ink/60">{label}</p>
      <p className="mt-1.5 font-serif text-[26px] leading-none font-bold text-brand-ink">
        {value}
      </p>
    </div>
  )
}
