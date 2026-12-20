const steps = [
  {
    number: "01",
    title: "Choose a Harvest",
    description: "Browse open batches from verified farmers.",
  },
  {
    number: "02",
    title: "Pre-order in kg",
    description: "Pick your quantity with advance payment.",
  },
  {
    number: "03",
    title: "Pay Securely",
    description: "Pay with bKash, Nagad, or card via banking.",
  },
  {
    number: "04",
    title: "Get It Delivered",
    description: "Fresh produce arrives after harvest.",
  },
] as const

export function HowItWorks() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          How KrishiHaat works
        </h2>

        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {steps.map((step) => (
            <li key={step.number} className="flex flex-col gap-2">
              <span className="text-lg font-bold text-brand-orange">
                {step.number}
              </span>
              <h3 className="text-sm font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="max-w-[16rem] text-xs leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
