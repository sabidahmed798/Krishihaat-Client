export interface MonthlyBucket {
  label: string
  total: number
  /** The current month is highlighted, older months stay green. */
  current: boolean
}

// Rounds the per-tick step up to a readable value (1, 1.5, 2, 2.5, 3, 4, 5,
// 6, 8 or 10 × a power of ten) so the axis lands on whole taka amounts.
export function niceMax(value: number): number {
  const rough = value / 4
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
  const normalized = rough / magnitude
  const step =
    (normalized <= 1
      ? 1
      : normalized <= 1.5
        ? 1.5
        : normalized <= 2
          ? 2
          : normalized <= 2.5
            ? 2.5
            : normalized <= 3
              ? 3
              : normalized <= 4
                ? 4
                : normalized <= 5
                  ? 5
                  : normalized <= 6
                    ? 6
                    : normalized <= 8
                      ? 8
                      : 10) * magnitude

  return step * 4
}

// ৳0 · ৳15k · ৳1.5k — compact axis labels.
export function tickLabel(value: number): string {
  if (value >= 1000) {
    const thousands = value / 1000
    return `৳${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`
  }

  return `৳${value}`
}

// Paid-order money per month, drawn as a CSS bar chart so the labels stay
// crisp at any width. Shared by the operator (revenue) and user (spending)
// dashboards — copy and the current-month colour come from the caller.
export function MonthlyBarsCard({
  title,
  subtitle,
  data,
  highlightColor = "var(--color-brand-orange)",
  emptyText = "No paid pre-orders yet.",
}: {
  title: string
  subtitle: string
  data: MonthlyBucket[]
  highlightColor?: string
  emptyText?: string
}) {
  const max = Math.max(0, ...data.map((entry) => entry.total))
  const hasData = max > 0
  const yMax = hasData ? niceMax(max) : 1
  const ticks = [0, 1, 2, 3, 4].map((step) => (yMax / 4) * step)

  return (
    <div className="flex flex-col rounded-2xl border border-brand-teal/15 bg-white p-5">
      <h2 className="font-serif text-[21px] leading-snug font-semibold text-brand-ink">
        {title}
      </h2>
      <p className="mt-0.5 text-[13px] text-brand-ink/60">{subtitle}</p>

      {!hasData ? (
        <p className="flex min-h-[212px] flex-1 items-center justify-center text-[13px] text-brand-ink/60">
          {emptyText}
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

            <div className="absolute inset-y-0 right-0 left-13 flex items-end justify-around">
              {data.map((entry) => (
                <div key={entry.label} className="flex h-full w-7 items-end">
                  {entry.total > 0 && (
                    <div
                      className="w-full rounded-t-[4px]"
                      style={{
                        height: `${Math.max((entry.total / yMax) * 100, 2)}%`,
                        backgroundColor: entry.current
                          ? highlightColor
                          : "var(--color-brand-forest)",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 flex justify-around pl-13">
            {data.map((entry) => (
              <span
                key={entry.label}
                className="w-7 text-center text-[11px] text-brand-ink/60"
              >
                {entry.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
