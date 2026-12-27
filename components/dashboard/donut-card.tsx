"use client"

import { useState } from "react"

export interface CropSlice {
  name: string
  amount: number
  /** Optional fixed colour; otherwise the brand ramp cycles by index. */
  color?: string
}

// Fallback ramp when the caller doesn't name a colour per slice: forest,
// the orange accent, teal, leaf green, gold and moss.
const PALETTE = [
  "var(--color-brand-forest)",
  "var(--color-brand-orange)",
  "var(--color-brand-teal)",
  "var(--color-brand-green)",
  "var(--color-brand-gold)",
  "var(--color-brand-moss)",
]

const taka = (value: number) => `৳${Math.round(value).toLocaleString("en-US")}`

// Whole percentages, but tiny non-zero shares read "<1%" instead of "0%".
function percentLabel(amount: number, total: number): string {
  const pct = (amount / total) * 100
  if (pct > 0 && pct < 1) return "<1%"
  return `${Math.round(pct)}%`
}

// A donut with a live centre: hovering (or tapping) a slice or legend row
// swaps the centre to that slice's amount. With no hover the centre shows
// the total (with a caption) or, when defaultTop is set, the biggest slice.
export function DonutCard({
  title,
  subtitle,
  slices,
  total,
  centerCaption,
  defaultTop = false,
}: {
  title: string
  subtitle: string
  slices: CropSlice[]
  total: number
  centerCaption?: string
  defaultTop?: boolean
}) {
  const [active, setActive] = useState<number | null>(null)

  const hasData = total > 0 && slices.length > 0

  const radius = 62
  const stroke = 26
  const circumference = 2 * Math.PI * radius

  let cumulative = 0
  const segments = slices.map((slice, index) => {
    const length = (slice.amount / total) * circumference
    // A small white gap keeps neighbouring slices readable.
    const gap = slices.length > 1 ? 5 : 0
    const visible = Math.max(length - gap, 1)

    const segment = {
      index,
      color: slice.color ?? PALETTE[index % PALETTE.length],
      dashArray: `${visible} ${circumference - visible}`,
      dashOffset: -cumulative,
    }

    cumulative += length
    return segment
  })

  const restingSlice =
    active !== null
      ? slices[active]
      : defaultTop && slices.length > 0
        ? slices[0]
        : null
  const toggle = (index: number) =>
    setActive((current) => (current === index ? null : index))

  return (
    <div className="@container flex flex-col rounded-2xl border border-brand-teal/15 bg-white p-5">
      <h2 className="font-serif text-[21px] leading-snug font-semibold text-brand-ink">
        {title}
      </h2>
      <p className="mt-0.5 text-[13px] text-brand-ink/60">{subtitle}</p>

      {/* Stacks by the card's own width, so narrow layouts never squish it. */}
      <div className="mt-5 flex flex-1 flex-col gap-5 @sm:flex-row @sm:items-center">
        <div className="relative size-40 shrink-0 self-center @sm:self-auto">
          <svg
            viewBox="0 0 160 160"
            role="img"
            aria-label={title}
            className="size-40"
          >
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="var(--color-brand-sage)"
              strokeWidth={stroke}
            />
            {hasData &&
              segments.map((segment) => (
                <circle
                  key={segment.index}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={stroke}
                  strokeDasharray={segment.dashArray}
                  strokeDashoffset={segment.dashOffset}
                  transform="rotate(-90 80 80)"
                  opacity={
                    active === null || active === segment.index ? 1 : 0.35
                  }
                  className="cursor-pointer"
                  onMouseEnter={() => setActive(segment.index)}
                  onMouseLeave={() => setActive(null)}
                  onClick={() => toggle(segment.index)}
                />
              ))}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <span className="font-serif text-[20px] leading-tight font-bold text-brand-ink">
              {taka(restingSlice ? restingSlice.amount : total)}
            </span>
            <span className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-brand-ink/60">
              {restingSlice ? restingSlice.name : (centerCaption ?? "")}
            </span>
          </div>
        </div>

        {hasData ? (
          <ul className="flex min-w-0 flex-1 flex-col gap-2.5">
            {slices.map((slice, index) => (
              <li
                key={slice.name}
                onMouseEnter={() => setActive(index)}
                onMouseLeave={() => setActive(null)}
                onClick={() => toggle(index)}
                className="flex cursor-pointer items-center gap-2.5"
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      slice.color ?? PALETTE[index % PALETTE.length],
                  }}
                />
                <span className="min-w-0 flex-1 truncate text-[14px] text-brand-ink">
                  {slice.name}
                </span>
                <span className="text-right text-[14px] font-semibold text-brand-ink">
                  {taka(slice.amount)}
                </span>
                <span className="w-9 text-right text-[13px] text-brand-ink/60">
                  {percentLabel(slice.amount, total)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex-1 text-[13px] text-brand-ink/60">
            No paid pre-orders yet — the split appears here.
          </p>
        )}
      </div>
    </div>
  )
}
