import { CropsInSeason } from "@/components/crops-in-season"
import { HeroBanner } from "@/components/hero-banner"
import { HowItWorks } from "@/components/how-it-works"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { WhyBuyFromFarmers } from "@/components/why-buy-from-farmers"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <HeroBanner />
        <CropsInSeason />
        <HowItWorks />
        <WhyBuyFromFarmers />
      </main>
      <SiteFooter />
    </div>
  )
}
