"use client"

import * as React from "react"
import Link from "next/link"
import {
  AppleIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  CarrotIcon,
  FishIcon,
  Flower2Icon,
  MilkIcon,
  RotateCwIcon,
  SproutIcon,
  WheatIcon,
  type LucideIcon,
} from "lucide-react"

import { categoryColor } from "@/components/dashboard/category-colors"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { fetchBatches, PAGE_SIZE, type Batch } from "@/lib/batches"

const MAX_CROPS = 8

// One icon per crop category, so a tile reads as its category at a glance.
const CATEGORY_ICON: Record<string, LucideIcon> = {
  "Rice & Grain": WheatIcon,
  Fruit: AppleIcon,
  Fish: FishIcon,
  "Honey & Dairy": MilkIcon,
  Vegetable: CarrotIcon,
  Spice: Flower2Icon,
}

function iconForCategory(category: string): LucideIcon {
  return CATEGORY_ICON[category] ?? SproutIcon
}

interface CropTile {
  name: string
  category: string
  batchCount: number
  /** Lowest ৳/kg across the crop's open batches. */
  fromPrice: number
  /** Earliest harvest date (ISO) among those batches. */
  nextHarvest: string
}

// Collapse the open batches into one tile per crop: how many batches are
// open, the cheapest entry price and the soonest harvest.
function toCropTiles(batches: Batch[]): CropTile[] {
  const tiles = new Map<string, CropTile>()

  for (const batch of batches) {
    if (batch.status !== "open") continue

    const existing = tiles.get(batch.cropName)

    if (existing) {
      existing.batchCount += 1
      existing.fromPrice = Math.min(existing.fromPrice, batch.pricePerKg)
      // ISO dates sort chronologically as plain strings.
      if (batch.harvestDate < existing.nextHarvest) {
        existing.nextHarvest = batch.harvestDate
      }
    } else {
      tiles.set(batch.cropName, {
        name: batch.cropName,
        category: batch.category,
        batchCount: 1,
        fromPrice: batch.pricePerKg,
        nextHarvest: batch.harvestDate,
      })
    }
  }

  return [...tiles.values()]
    .sort((a, b) => b.batchCount - a.batchCount || a.name.localeCompare(b.name))
    .slice(0, MAX_CROPS)
}

// "10 Jun" — the tile only needs the day and month.
function formatHarvest(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""

  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
}

// The settled result of the last fetch, tagged with the nonce it belongs
// to (same pattern as BatchBrowser), so loading and error are derived.
interface FetchState {
  key: string
  tiles: CropTile[] | null
  error: string | null
}

function TilesSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="h-44 animate-pulse rounded-xl bg-card" />
      ))}
    </div>
  )
}

export function CropsInSeason() {
  const [state, setState] = React.useState<FetchState | null>(null)
  const [nonce, setNonce] = React.useState(0)

  const key = String(nonce)

  React.useEffect(() => {
    const controller = new AbortController()
    let cancelled = false

    const settle = (tiles: CropTile[] | null, error: string | null) => {
      if (!cancelled) setState({ key, tiles, error })
    }

    fetchBatches({ page: 1 }, controller.signal)
      .then(async (first) => {
        let batches = first.batches

        // Page 2 widens the crop variety when there is more than one page;
        // failing to read it must not take the whole section down.
        if (first.total > PAGE_SIZE) {
          try {
            const second = await fetchBatches({ page: 2 }, controller.signal)
            batches = [...batches, ...second.batches]
          } catch {
            // Keep page 1's batches.
          }
        }

        settle(toCropTiles(batches), null)
      })
      .catch((caught: unknown) => {
        if (caught instanceof DOMException && caught.name === "AbortError") {
          return
        }
        settle(
          null,
          caught instanceof Error ? caught.message : "Failed to load crops"
        )
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [key])

  const isCurrent = state?.key === key
  const tiles = isCurrent ? (state?.tiles ?? null) : null
  const error = isCurrent ? (state?.error ?? null) : null
  const isLoading = !isCurrent

  return (
    <section className="bg-muted">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Crops in Season
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                What farmer groups are harvesting right now — pick your crop,
                pre-order in kg, and it ships fresh after harvest.
              </p>
            </div>

            <Link
              href="/harvest-batches"
              className="group inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand-teal underline-offset-4 hover:underline"
            >
              Browse all batches
              <ArrowRightIcon
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </Reveal>

        <div aria-busy={isLoading} className="mt-10">
          {error ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center"
            >
              <p className="text-sm font-medium text-foreground">{error}</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                We could not load the crops in season. Make sure the API server
                is running, then try again.
              </p>
              <Button
                variant="outline"
                onClick={() => setNonce((value) => value + 1)}
                className="rounded-full"
              >
                <RotateCwIcon aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : tiles === null && isLoading ? (
            <TilesSkeleton />
          ) : tiles && tiles.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {tiles.map((tile, index) => {
                const color = categoryColor(tile.category)
                const Icon = iconForCategory(tile.category)
                const harvest = formatHarvest(tile.nextHarvest)

                return (
                  <Reveal key={tile.name} delay={Math.min(index, 5) * 80}>
                    <Link
                      href={`/harvest-batches?search=${encodeURIComponent(tile.name)}`}
                      className="group flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-brand-teal"
                    >
                      <span
                        className="flex size-10 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${color} 15%, white)`,
                          color,
                        }}
                      >
                        <Icon aria-hidden="true" className="size-5" />
                      </span>

                      <div className="flex-1">
                        <h3 className="text-base font-semibold text-foreground transition-colors group-hover:text-brand-teal">
                          {tile.name}
                        </h3>
                        <p className="mt-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                          {tile.category}
                        </p>
                      </div>

                      {harvest && (
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarDaysIcon
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                          />
                          Harvest {harvest}
                        </p>
                      )}

                      <div className="flex items-baseline justify-between border-t border-border pt-3">
                        <span className="text-sm font-semibold text-brand-ink">
                          ৳{tile.fromPrice.toLocaleString("en-US")}
                          <span className="font-normal text-muted-foreground">
                            /kg
                          </span>
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {tile.batchCount}{" "}
                          {tile.batchCount === 1 ? "batch" : "batches"}
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center">
              <SproutIcon
                aria-hidden="true"
                className="size-8 text-muted-foreground"
              />
              <div>
                <p className="text-sm font-medium text-foreground">
                  No crops are open for pre-order right now
                </p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  New batches appear here as soon as a farmer group lists one.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
