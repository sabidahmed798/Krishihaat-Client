import Link from "next/link"
import { Leaf } from "lucide-react"

import { NewsletterForm } from "@/components/newsletter-form"

const footerColumns = [
  {
    title: "Harvests",
    links: [
      { href: "/harvest-batches", label: "Harvest Batches" },
      { href: "/harvest-batches/mango", label: "Mango Pre-orders" },
      { href: "/harvest-batches/lychee", label: "Lychee" },
      { href: "/harvest-batches/rice", label: "Rice & Honey" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/ai-assistant", label: "AI Assistant" },
      { href: "/sell", label: "Sell Your Harvest" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/help", label: "Help Center" },
      { href: "/payments", label: "Payments & Refunds" },
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
]

const socialLinks = [
  { href: "https://facebook.com", label: "Facebook" },
  { href: "https://x.com", label: "X" },
  { href: "https://instagram.com", label: "Instagram" },
  { href: "https://youtube.com", label: "YouTube" },
]

export function SiteFooter() {
  return (
    <footer className="bg-brand-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex w-fit items-center gap-2">
              <Leaf className="size-5 text-brand-green" aria-hidden="true" />
              <span className="text-lg font-bold tracking-tight">
                KrishiHaat
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              Verified farmer groups sell upcoming mango, lychee, rice and honey
              directly to you. Pay online, get it fresh after harvest.
            </p>
            <div className="mt-6">
              <p className="mb-2 text-sm font-medium">Season updates in your inbox</p>
              <NewsletterForm />
            </div>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-sm font-semibold">{column.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/60 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/50">
            © 2026 KrishiHaat. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-white/60 transition-colors hover:text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
