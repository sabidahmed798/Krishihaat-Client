import { AboutSection } from "@/components/about-section"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata = {
  title: "About · KrishiHaat",
}

export default function AboutPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <AboutSection />
      </main>
      <SiteFooter />
    </div>
  )
}
