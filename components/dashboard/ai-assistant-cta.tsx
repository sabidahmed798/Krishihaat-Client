import Link from "next/link"

import { Button } from "@/components/ui/button"

// Closing call to action on the buyer Overview, linking to the site's
// AI Harvest Assistant (same destination as the header/footer nav).
export function AiAssistantCta() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-brand-forest px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-serif text-lg font-semibold text-white">
          Not sure what to pre-order next?
        </p>
        <p className="mt-1 text-sm text-white/70">
          Tell the AI Harvest Assistant your kg and budget. It suggests open
          batches that fit.
        </p>
      </div>

      <Button
        render={<Link href="/ai-assistant" />}
        className="h-9 shrink-0 rounded-full bg-brand-gold px-5 text-brand-ink hover:bg-[#d69914]"
      >
        Ask the AI Assistant
      </Button>
    </div>
  )
}
