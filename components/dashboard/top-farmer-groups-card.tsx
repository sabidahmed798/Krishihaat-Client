import { formatTaka } from "@/lib/admin-analytics"

// Top farmer groups by revenue: the design's numbered podium list —
// gold rank circles, group name, taka amount right-aligned.
export function TopFarmerGroupsCard({
  groups,
}: {
  groups: { name: string; total: number }[]
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-brand-teal/15 bg-white p-5">
      <h2 className="font-serif text-[21px] leading-snug font-semibold text-brand-ink">
        Top farmer groups
      </h2>
      <p className="mt-0.5 text-[13px] text-brand-ink/60">By revenue</p>

      {groups.length === 0 ? (
        <p className="flex min-h-[180px] flex-1 items-center justify-center text-[13px] text-brand-ink/60">
          No valid payments yet.
        </p>
      ) : (
        <ol className="mt-5 flex flex-col gap-4">
          {groups.map((group, index) => (
            <li key={group.name} className="flex items-center gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f7e7b8] text-[13px] font-semibold text-[#8a6512]">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-brand-ink">
                {group.name}
              </span>
              <span className="shrink-0 text-sm font-semibold text-brand-ink">
                {formatTaka(group.total)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
