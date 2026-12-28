import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "cn"

export interface StatusEntry {
  key: string
  label: string
  count: number
  color: string
}

// One stacked bar plus a two-column legend. Shared by the buyer
// dashboard's order split and the admin analytics status cards — only
// the entries (and therefore the colours) differ per caller. Entries
// with a zero count are dropped from both the bar and the legend, so
// the legend only ever shows statuses that actually occurred.
export function StatusBreakdownCard({
  title,
  description,
  entries,
  emptyText,
  className,
}: {
  title: string
  description?: string
  entries: StatusEntry[]
  emptyText: string
  className?: string
}) {
  const total = entries.reduce((sum, entry) => sum + entry.count, 0)
  const present = entries.filter((entry) => entry.count > 0)

  return (
    <Card className={cn("ring-brand-teal/15", className)}>
      <CardHeader>
        <CardTitle className="font-serif text-[21px] font-semibold text-brand-ink">
          {title}
        </CardTitle>
        {description && (
          <CardDescription className="text-[13px] text-brand-ink/60">
            {description}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent>
        {total === 0 ? (
          <p className="text-[13px] text-brand-ink/60">{emptyText}</p>
        ) : (
          <>
            <div
              role="img"
              aria-label={title}
              className="flex h-2.5 overflow-hidden rounded-full"
            >
              {present.map((entry) => (
                <div
                  key={entry.key}
                  style={{
                    width: `${(entry.count / total) * 100}%`,
                    backgroundColor: entry.color,
                  }}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {present.map((entry) => (
                <div key={entry.key} className="flex items-center gap-2 text-[13px]">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="flex-1 text-brand-ink">{entry.label}</span>
                  <span className="font-semibold text-brand-ink">
                    {entry.count}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
