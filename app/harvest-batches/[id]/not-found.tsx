import Link from "next/link"
import { SearchXIcon } from "lucide-react"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"

export default function BatchNotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-4 py-24 text-center sm:px-6">
          <SearchXIcon
            className="size-8 text-muted-foreground"
            aria-hidden="true"
          />
          <div>
            <h1 className="text-xl font-semibold">Harvest batch not found</h1>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              This batch may have been removed, or the link is out of date.
              Browse the open harvest batches to find what&apos;s available.
            </p>
          </div>
          <Button
            render={<Link href="/harvest-batches" />}
            variant="outline"
            className="rounded-full"
          >
            Back to harvest batches
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
