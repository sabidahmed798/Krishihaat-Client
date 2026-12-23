"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "cn"

interface BatchPaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

type PageItem = number | "ellipsis"

// 1 … 4 5 6 … 12 — first page, last page and a window around the current one.
function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const items: PageItem[] = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(totalPages - 1, page + 1)

  if (start > 2) items.push("ellipsis")
  for (let current = start; current <= end; current += 1) items.push(current)
  if (end < totalPages - 1) items.push("ellipsis")

  items.push(totalPages)
  return items
}

// Challenge 3: Previous / Next buttons plus page numbers, driven by the
// page + totalPages the server returned for the current filters.
export function BatchPagination({
  page,
  totalPages,
  onPageChange,
}: BatchPaginationProps) {
  if (totalPages < 1) return null

  const items = getPageItems(page, totalPages)

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Go to previous page"
        className="rounded-full"
      >
        <ChevronLeftIcon aria-hidden="true" />
        Previous
      </Button>

      <ul className="flex items-center gap-1.5">
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="px-1.5 text-sm text-muted-foreground"
            >
              …
            </li>
          ) : (
            <li key={item}>
              <Button
                variant={item === page ? "default" : "outline"}
                onClick={() => onPageChange(item)}
                aria-label={`Go to page ${item}`}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  "size-8 rounded-full px-0",
                  item === page &&
                    "bg-brand-ink font-semibold text-white hover:bg-brand-ink/90"
                )}
              >
                {item}
              </Button>
            </li>
          )
        )}
      </ul>

      <Button
        variant="outline"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Go to next page"
        className="rounded-full"
      >
        Next
        <ChevronRightIcon aria-hidden="true" />
      </Button>
    </nav>
  )
}
