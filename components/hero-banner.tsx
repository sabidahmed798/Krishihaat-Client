"use client"

import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Reveal } from "@/components/reveal"
import { authClient } from "@/lib/auth-client"

const featuredHarvest = {
  name: "Rajshahi Himsagar Mango",
  offeredKg: 2000,
  availableKg: 1240,
  harvestDate: "10 Jun",
  pricePerKg: 120,
}

export function HeroBanner() {
  const { data: session, isPending } = authClient.useSession()

  const showRegisterCta = !isPending && !session

  const claimedPercent = Math.round(
    ((featuredHarvest.offeredKg - featuredHarvest.availableKg) /
      featuredHarvest.offeredKg) *
      100
  )

  return (
    <section className="bg-brand-teal text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
        <div>
          <Reveal>
            <Badge className="h-7 rounded-full bg-brand-cream px-3.5 text-[13px] font-medium text-brand-ink">
              Pre-order season 2026
            </Badge>
          </Reveal>

          <Reveal delay={80} className="mt-6">
            <h1 className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Pre-order this season harvest, straight from the farmer
            </h1>
          </Reveal>

          <Reveal delay={160} className="mt-5">
            <p className="max-w-xl text-base leading-relaxed text-white/70">
              Verified farmer groups sell upcoming mango, lychee, rice and honey
              directly to you. Pay online, get it fresh after harvest.
            </p>
          </Reveal>

          <Reveal delay={240} className="mt-8">
            <div className="flex flex-wrap gap-3">
              <Button
                nativeButton={false}
                size="lg"
                render={<Link href="/harvest-batches" />}
                className="rounded-full bg-brand-orange px-7 font-semibold text-white hover:bg-brand-orange/90"
              >
                Browse Harvests
              </Button>
              {showRegisterCta && (
                <Button
                  nativeButton={false}
                  size="lg"
                  variant="outline"
                  render={<Link href="/register" />}
                  className="rounded-full border-white/40 bg-transparent px-7 font-semibold text-white hover:bg-white/10 hover:text-white"
                >
                  Sell Your Harvest
                </Button>
              )}
            </div>
          </Reveal>
        </div>

        <Reveal delay={320}>
          <Card className="gap-0 overflow-hidden rounded-2xl bg-card p-0 shadow-2xl ring-0 shadow-black/30">
            <div className="relative flex h-56 items-end bg-[linear-gradient(135deg,#0f3f44_0%,#1f6b57_45%,#8ecf9a_100%)] p-6 sm:h-64">
              <CardHeader className="p-0">
                <CardTitle className="text-xl font-semibold text-white sm:text-2xl">
                  {featuredHarvest.name}
                </CardTitle>
              </CardHeader>
            </div>

            <CardContent className="bg-card px-6 py-5 text-card-foreground">
              <p className="text-sm font-semibold">
                {featuredHarvest.offeredKg.toLocaleString("en-US")} kg offered ·
                harvest {featuredHarvest.harvestDate}
              </p>

              <div
                role="progressbar"
                aria-valuenow={claimedPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Harvest claimed"
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-brand-green"
                  style={{ width: `${claimedPercent}%` }}
                />
              </div>

              <p className="mt-3 text-xs text-muted-foreground">
                {featuredHarvest.availableKg.toLocaleString("en-US")} kg still
                available · ৳{featuredHarvest.pricePerKg}/kg
              </p>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </section>
  )
}
