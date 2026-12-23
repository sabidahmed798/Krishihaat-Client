"use client"

import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORIES, DISTRICTS, SORT_OPTIONS } from "@/lib/batches"

interface BatchFiltersProps {
  search: string
  category: string
  district: string
  sort: string
  hasActiveFilters: boolean
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onDistrictChange: (value: string) => void
  onSortChange: (value: string) => void
  onClear: () => void
}

const selectTriggerClass = "h-9 w-full rounded-lg sm:w-44 [&>span]:line-clamp-1"

// Challenge 1: search bar (batch title or crop name), category + district
// filters and a sort dropdown. Every change is pushed to the URL, which also
// resets the list back to page 1 (Challenge 3).
export function BatchFilters({
  search,
  category,
  district,
  sort,
  hasActiveFilters,
  onSearchChange,
  onCategoryChange,
  onDistrictChange,
  onSortChange,
  onClear,
}: BatchFiltersProps) {
  const [searchValue, setSearchValue] = React.useState(search)
  const lastPushedSearch = React.useRef(search)

  // Keep the input in sync when the URL changes from the outside
  // (clear filters, browser back/forward) without fighting the user's typing.
  React.useEffect(() => {
    if (search !== lastPushedSearch.current) {
      lastPushedSearch.current = search
      setSearchValue(search)
    }
  }, [search])

  // Debounced search: push to the URL 400ms after the user stops typing.
  React.useEffect(() => {
    if (searchValue === lastPushedSearch.current) return

    const timer = setTimeout(() => {
      lastPushedSearch.current = searchValue
      onSearchChange(searchValue)
    }, 400)

    return () => clearTimeout(timer)
  }, [searchValue, onSearchChange])

  const submitSearch = () => {
    if (searchValue !== lastPushedSearch.current) {
      lastPushedSearch.current = searchValue
      onSearchChange(searchValue)
    }
  }

  return (
    <section aria-label="Search and filter batches" className="mt-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form
          role="search"
          className="relative w-full lg:max-w-xs"
          onSubmit={(event) => {
            event.preventDefault()
            submitSearch()
          }}
        >
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search title or crop..."
            aria-label="Search batches by title or crop name"
            className="h-9 rounded-lg pr-2.5 pl-8"
          />
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex">
          <Select
            value={category}
            onValueChange={(value) => onCategoryChange(value ?? "")}
          >
            <SelectTrigger className={selectTriggerClass}>
              <SelectValue>{(value: string) => value || "All categories"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All categories</SelectItem>
              {CATEGORIES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={district}
            onValueChange={(value) => onDistrictChange(value ?? "")}
          >
            <SelectTrigger className={selectTriggerClass}>
              <SelectValue>{(value: string) => value || "All districts"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All districts</SelectItem>
              {DISTRICTS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sort}
            onValueChange={(value) => onSortChange(value ?? "")}
          >
            <SelectTrigger className={selectTriggerClass}>
              <SelectValue>
                {(value: string) =>
                  SORT_OPTIONS.find((option) => option.value === value)?.label ??
                  SORT_OPTIONS[0].label
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={onClear}
            className="h-9 shrink-0 gap-1.5 self-start rounded-lg px-3 text-muted-foreground hover:text-foreground lg:self-auto"
          >
            <XIcon className="size-4" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>
    </section>
  )
}
