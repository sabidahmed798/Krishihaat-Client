import {
  HandCoinsIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react"

import { Reveal } from "@/components/reveal"

const benefits: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: HandCoinsIcon,
    title: "Farmers keep more",
    description:
      "Verified groups sell directly to you, so no middlemen take a cut of the price you pay.",
  },
  {
    icon: TruckIcon,
    title: "Fresh after harvest",
    description:
      "You pre-order before the crop is picked, so it reaches you within days — not weeks in storage.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Verified farmer groups",
    description:
      "Every operator is checked by our team before a single batch can be listed.",
  },
  {
    icon: RefreshCwIcon,
    title: "Failed harvests refunded",
    description:
      "If a batch fails before dispatch, your pre-order is refunded in full.",
  },
]

export function WhyBuyFromFarmers() {
  return (
    <section className="bg-muted">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Why Buy From Farmers
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every pre-order cuts out the middlemen — fairer prices for the
            groups who grow your food, and fresher produce on your table.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => (
            <Reveal key={benefit.title} delay={Math.min(index, 5) * 80}>
              <div className="h-full rounded-xl border border-border bg-card p-5">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
                  <benefit.icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {benefit.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
