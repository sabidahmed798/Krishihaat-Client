"use client"

import * as React from "react"

import { cn } from "cn"

interface RevealProps {
  /** Extra classes for the wrapper (grid sizing, spacing, flex, …). */
  className?: string
  /** Stagger offset in ms — cards in a row animate one after another. */
  delay?: number
  children: React.ReactNode
}

// Fades and slides its children up as they scroll into view, once per
// element (IntersectionObserver). prefers-reduced-motion users get the
// final state straight from CSS, before the observer even runs.
export function Reveal({ className, delay = 0, children }: RevealProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [revealed, setRevealed] = React.useState(false)

  React.useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      // Start once the element is 60px inside the viewport, so it has
      // room to finish before reaching the top.
      { rootMargin: "0px 0px -60px 0px" }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-reveal
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        "transition-all duration-700 ease-out",
        "motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
        revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
        className
      )}
    >
      {children}
    </div>
  )
}
