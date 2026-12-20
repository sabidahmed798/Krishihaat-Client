import Link from "next/link"
import { Leaf } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "cn"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/harvest-batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
] as const

const activePath = "/"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Leaf className="size-5 text-brand-green" aria-hidden="true" />
          <span className="text-lg font-bold tracking-tight text-brand-ink">
            KrishiHaat
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {navLinks.map((link) => {
            const isActive = link.href === activePath
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-16 items-center text-sm transition-colors",
                  isActive
                    ? "font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-orange" />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="lg"
            render={<Link href="/login" />}
            className="rounded-lg px-4 font-medium"
          >
            Login
          </Button>
          <Button
            size="lg"
            render={<Link href="/register" />}
            className="rounded-lg bg-brand-ink px-4 font-medium text-white hover:bg-brand-ink/90"
          >
            Register
          </Button>
        </div>
      </div>
    </header>
  )
}
