export interface KgSoldRow {
  id: string
  title: string
  soldKg: number
  /** Fully booked batches get the soil-brown bar, partial ones gold. */
  soldOut: boolean
}

const kg = (value: number) => `${value.toLocaleString("en-US")} kg`

// Top batches by booked kilos, each with a bar scaled to the biggest seller.
export function KgSoldCard({ rows }: { rows: KgSoldRow[] }) {
  const max = rows.length > 0 ? Math.max(...rows.map((row) => row.soldKg)) : 1

  return (
    <div className="flex flex-col rounded-2xl border border-brand-teal/15 bg-white p-5">
      <h2 className="font-serif text-[21px] leading-snug font-semibold text-brand-ink">
        Kg sold per batch
      </h2>
      <p className="mt-0.5 text-[13px] text-brand-ink/60">
        Top batches by booked kg
      </p>

      {rows.length === 0 ? (
        <p className="mt-4 flex flex-1 items-center text-[13px] text-brand-ink/60">
          No kg booked yet.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {rows.map((row) => (
            <div key={row.id}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-[14px] text-brand-ink">
                  {row.title}
                </span>
                <span className="shrink-0 text-[14px] font-semibold text-brand-ink">
                  {kg(row.soldKg)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-sage">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max((row.soldKg / max) * 100, 1.5)}%`,
                    backgroundColor: row.soldOut
                      ? "var(--color-brand-forest)"
                      : "var(--color-brand-gold)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
