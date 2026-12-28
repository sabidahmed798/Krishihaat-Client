import { formatTaka } from "@/lib/admin-analytics"

// Platform analytics header: three plain white cards plus the
// forest-green revenue card with its gold figure, as in the design.
export function AnalyticsStats({
  totalUsers,
  totalOperators,
  pendingOperators,
  totalBatches,
  totalRevenue,
}: {
  totalUsers: number
  totalOperators: number
  pendingOperators: number
  totalBatches: number
  totalRevenue: number
}) {
  return (
    <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total users" value={totalUsers} />
      <StatCard
        label="Total operators"
        value={totalOperators}
        note={
          pendingOperators > 0
            ? `${pendingOperators} waiting for verification`
            : "All verified"
        }
      />
      <StatCard label="Total batches" value={totalBatches} />

      <div className="flex flex-col rounded-2xl bg-brand-forest px-5 py-4">
        <p className="text-[13px] text-white/70">Total revenue</p>
        <p className="mt-2 text-[30px] leading-none font-bold text-brand-gold">
          {formatTaka(totalRevenue)}
        </p>
        <p className="mt-2.5 text-[12px] text-white/55">All valid payments</p>
      </div>
    </section>
  )
}

function StatCard({
  label,
  value,
  note,
}: {
  label: string
  value: number
  note?: string
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-brand-teal/15 bg-white px-5 py-4">
      <p className="text-[13px] text-brand-ink/60">{label}</p>
      <p className="mt-2 text-[30px] leading-none font-bold text-brand-ink">
        {value.toLocaleString("en-IN")}
      </p>
      {note && <p className="mt-2 text-[12px] text-brand-ink/50">{note}</p>}
    </div>
  )
}
