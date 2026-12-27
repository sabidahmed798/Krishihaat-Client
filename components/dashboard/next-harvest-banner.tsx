import { SproutIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

// The nearest upcoming harvest among the buyer's active pre-orders, with a
// countdown badge. Rendered by the user Overview only when one exists.
export function NextHarvestBanner({
  title,
  farmName,
  quantityKg,
  harvestLabel,
  image,
  daysToGo,
}: {
  title: string
  farmName: string
  quantityKg: number
  /** Already formatted, e.g. "17 Dec 2026". */
  harvestLabel: string
  image?: string
  daysToGo: number
}) {
  return (
    <Card className="flex-row items-center ring-brand-teal/15">
      <CardContent className="flex w-full items-center gap-4">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- batch images are user-supplied URLs
          <img
            src={image}
            alt=""
            className="size-14 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-sage text-brand-green"
          >
            <SproutIcon className="size-6" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium tracking-wide text-brand-ink/60 uppercase">
            Next harvest
          </p>
          <p className="mt-0.5 truncate font-serif text-lg font-semibold text-brand-ink">
            {title}
          </p>
          <p className="mt-0.5 text-[13px] text-brand-ink/60">
            {quantityKg.toLocaleString("en-US")} kg from {farmName}, harvest on{" "}
            {harvestLabel}
          </p>
        </div>

        <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-full bg-brand-cream text-center">
          <span className="font-serif text-2xl leading-none font-bold text-brand-ink">
            {daysToGo}
          </span>
          <span className="mt-1 text-[10px] text-brand-ink/60">
            {daysToGo === 1 ? "day to go" : "days to go"}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
