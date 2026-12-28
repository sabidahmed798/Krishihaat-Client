import Link from "next/link"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center bg-muted px-6 py-24 text-center">
        <p className="text-7xl font-bold tracking-tight text-brand-teal sm:text-8xl">
          404
        </p>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-brand-ink sm:text-3xl">
          This field is empty
        </h1>

        <p className="mt-3 max-w-md text-sm text-muted-foreground">
          The page you are looking for has not been planted yet.
        </p>

        <Button
          render={<Link href="/" />}
          className="mt-8 h-10 rounded-full bg-brand-teal px-6 font-medium text-white hover:bg-brand-teal/90"
        >
          Back to Home
        </Button>
      </main>
      <SiteFooter />
    </div>
  )
}
