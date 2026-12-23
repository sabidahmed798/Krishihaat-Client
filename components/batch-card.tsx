import Link from "next/link"
import {
  CalendarDaysIcon,
  MapPinIcon,
  SproutIcon,
  StoreIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "cn"
import type { Batch } from "@/lib/batches"

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

export function BatchCard({ batch }: { batch: Batch }) {
  const soldOut = batch.availableKg <= 0
  const claimedPercent = Math.min(
    100,
    Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100)
  )

  return (
    <Card className="flex h-full flex-col gap-0 overflow-hidden rounded-xl p-0">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- batch images are user-supplied URLs */}
        <img
          src={batch.image}
          alt={batch.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
        />

        {soldOut && (
          <Badge
            variant="destructive"
            className="absolute top-3 left-3 rounded-full bg-brand-orange px-3 py-1 text-white"
          >
            Sold Out
          </Badge>
        )}

        <Badge className="absolute top-3 right-3 rounded-full bg-brand-cream px-3 py-1 text-brand-ink">
          {batch.category}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-sm font-semibold text-foreground">
            {batch.title}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <SproutIcon className="size-3.5 text-brand-green" aria-hidden="true" />
            {batch.cropName}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPinIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-1">{batch.district}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDaysIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-1">{formatDate(batch.harvestDate)}</span>
          </span>
        </div>

        <div>
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-semibold text-foreground">
              ৳{batch.pricePerKg.toLocaleString("en-US")}
              <span className="font-normal text-muted-foreground">/kg</span>
            </span>
            <span
              className={cn(
                "text-muted-foreground",
                soldOut && "font-medium text-brand-orange"
              )}
            >
              {soldOut
                ? "Sold out"
                : `${batch.availableKg.toLocaleString("en-US")} kg left`}
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={claimedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Harvest claimed"
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-brand-green"
              style={{ width: `${claimedPercent}%` }}
            />
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <StoreIcon className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">{batch.farmName}</span>
        </p>

        <Button
          render={<Link href={`/harvest-batches/${batch._id}`} />}
          variant="outline"
          className="mt-auto w-full rounded-full font-semibold"
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  )
}
