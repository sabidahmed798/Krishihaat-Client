import { niceMax, tickLabel } from "@/components/dashboard/monthly-bars-card"

// Revenue by crop category: the design's plain forest-green column
// chart. Shares the axis helpers with MonthlyBarsCard so both cards on
// the page tick the same way; category names are full words, so each
// column gets a flexible slot instead of the fixed month width.
export function RevenueByCategoryCard({
  data,
}: {
  data: { name: string; total: number }[]
}) {
  const max = Math.max(0, ...data.map((entry) => entry.total))
  const hasData = max > 0
  const yMax = hasData ? niceMax(max) : 1
  const ticks = [0, 1, 2, 3, 4].map((step) => (yMax / 4) * step)

  return (
    <div className="flex flex-col rounded-2xl border border-brand-teal/15 bg-white p-5">
      <h2 className="font-serif text-[21px] leading-snug font-semibold text-brand-ink">
        Revenue by crop category
      </h2>
      <p className="mt-0.5 text-[13px] text-brand-ink/60">
        Group by category, Sum of valid payment amounts
      </p>

      {!hasData ? (
        <p className="flex min-h-[212px] flex-1 items-center justify-center text-[13px] text-brand-ink/60">
          No valid payments yet.
        </p>
      ) : (
        <div className="mt-6 flex flex-1 flex-col">
          <div className="relative min-h-[180px] flex-1">
            {ticks.map((tick, index) => (
              <div
                key={tick}
                className="absolute inset-x-0 flex items-center gap-2"
                style={{
                  // ৳0 anchors the bottom of the plot, the biggest tick the top.
                  top: `${((4 - index) / 4) * 100}%`,
                  transform: "translateY(-50%)",
                }}
              >
                <span className="w-11 shrink-0 text-right text-[11px] text-brand-ink/60">
                  {tickLabel(tick)}
                </span>
                <span className="h-px flex-1 bg-brand-teal/10" />
              </div>
            ))}

            <div className="absolute inset-y-0 right-0 left-13 flex items-end">
              {data.map((entry) => (
                <div
                  key={entry.name}
                  className="flex h-full flex-1 items-end justify-center"
                >
                  {entry.total > 0 && (
                    <div
                      className="w-7 rounded-t-[4px] bg-brand-forest"
                      style={{
                        height: `${Math.max((entry.total / yMax) * 100, 2)}%`,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 flex pl-13">
            {data.map((entry) => (
              <span
                key={entry.name}
                className="flex-1 text-center text-[11px] text-brand-ink/60"
              >
                {entry.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
