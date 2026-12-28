const pillars = [
  {
    title: "1. Farmers post batches",
    description:
      "Verified operators list an upcoming harvest with kg, price and date.",
  },
  {
    title: "2. Buyers pre-order",
    description: "Pay securely with Stripe before the crop is picked.",
  },
  {
    title: "3. Delivered fresh",
    description:
      "Batches move Open → Dispatched → Delivered. Failed harvests are refunded.",
  },
] as const

export function AboutSection() {
  return (
    <section className="bg-muted">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl">
          From the farm to your home, without middlemen
        </h2>

        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Mangoes, lychee, aromatic rice, honey and river fish pass through 3 to
          4 middlemen. KrishiHaat lets verified farmer groups sell before
          harvest, so farmers get paid early and buyers get fresh, traceable
          produce.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-xl border border-border bg-card p-5"
            >
              <h3 className="text-base font-semibold text-brand-ink">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
