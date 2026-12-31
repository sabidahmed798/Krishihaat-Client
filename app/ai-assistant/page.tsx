import { AiAssistant } from "@/components/ai-assistant"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata = {
  title: "AI Assistant · KrishiHaat",
}

export default function AiAssistantPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <AiAssistant />
      </main>
      <SiteFooter />
    </div>
  )
}
