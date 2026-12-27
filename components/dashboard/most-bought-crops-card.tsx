import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export interface CropKgRow {
  name: string
  kg: number
  /** The crop's category colour, so it matches the spending donut. */
  color: string
}

// Top crops by kilos booked, each with a bar scaled to the biggest buyer.
export function MostBoughtCropsCard({ rows }: { rows: CropKgRow[] }) {
  const max = rows.length > 0 ? Math.max(...rows.map((row) => row.kg)) : 1

  return (
    <Card className="ring-brand-teal/15">
      <CardHeader>
        <CardTitle className="font-serif text-[21px] font-semibold text-brand-ink">
          Most bought crops
        </CardTitle>
        <CardDescription className="text-[13px] text-brand-ink/60">
          By kg, paid orders
        </CardDescription>
      </CardHeader>

      <CardContent>
        {rows.length === 0 ? (
          <p className="text-[13px] text-brand-ink/60">
            No paid pre-orders yet.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {rows.map((row) => (
              <div key={row.name}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-[14px] text-brand-ink">
                    {row.name}
                  </span>
                  <span className="shrink-0 text-[14px] font-semibold text-brand-ink">
                    {row.kg.toLocaleString("en-US")} kg
                  </span>
                </div>
                <div
                  className="mt-2 h-2 rounded-full"
                  style={{
                    width: `${Math.max((row.kg / max) * 100, 3)}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
