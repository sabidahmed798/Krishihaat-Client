import Link from "next/link"

export interface OpenBatchTile {
  id: string
  title: string
  /** Already formatted, e.g. "31 Jan 2027". */
  harvestLabel: string
  pricePerKg: number
  totalKg: number
  bookedKg: number
  leftKg: number
  soldOut: boolean
}

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`
const kg = (value: number) => `${value.toLocaleString("en-US")} kg`

// Every open batch as a booking-progress tile, plus the shortcut to add one.
export function OpenBatchesCard({ tiles }: { tiles: OpenBatchTile[] }) {
  return (
    <div className="flex flex-col rounded-2xl border border-brand-teal/15 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-[21px] leading-snug font-semibold text-brand-ink">
            Open batches
          </h2>
          <p className="mt-0.5 text-[13px] text-brand-ink/60">
            How much of each batch is booked
          </p>
        </div>
        <Link
          href="/dashboard/inventory"
          className="shrink-0 rounded-full bg-brand-gold px-4 py-2 text-[13px] font-medium text-brand-ink transition-colors hover:bg-[#d69914]"
        >
          Add a batch
        </Link>
      </div>

      {tiles.length === 0 ? (
        <p className="mt-4 flex flex-1 items-center text-[13px] text-brand-ink/60">
          No open batches right now.
        </p>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {tiles.map((tile) => {
            const percent =
              tile.totalKg > 0 ? (tile.bookedKg / tile.totalKg) * 100 : 0

            return (
              <div key={tile.id} className="rounded-xl bg-brand-sage p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate text-[14px] font-medium text-brand-ink">
                    {tile.title}
                  </p>
                  {tile.soldOut && (
                    <span className="shrink-0 rounded-full bg-brand-forest px-2 py-0.5 text-[10px] font-medium text-white">
                      Sold out
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12px] text-brand-ink/70">
                  Harvest {tile.harvestLabel}, {taka(tile.pricePerKg)}/kg
                </p>
                {/* White track so the fill reads against the sage tile. */}
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: tile.soldOut
                        ? "var(--color-brand-forest)"
                        : "var(--color-brand-gold)",
                    }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[12px] text-brand-ink/70">
                  <span>{kg(tile.bookedKg)} booked</span>
                  <span>{kg(tile.leftKg)} left</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
