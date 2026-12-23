"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { RotateCwIcon, SearchXIcon } from "lucide-react"

import { BatchCard } from "@/components/batch-card"
import { BatchFilters } from "@/components/batch-filters"
import { BatchPagination } from "@/components/batch-pagination"
import { Button } from "@/components/ui/button"
import { fetchBatches, PAGE_SIZE, type BatchListResult } from "@/lib/batches"
import { cn } from "cn"

interface UpdateOptions {
  // Page changes keep the page param; anything else resets to page 1.
  keepPage?: boolean
  scroll?: boolean
}

// The settled result of the last fetch, tagged with the query it belongs to.
// Loading and error are derived from it, so no setState is needed in the
// effect body (react-hooks/set-state-in-effect).
interface FetchState {
  key: string
  data: BatchListResult | null
  error: string | null
}

function ResultsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="h-[24rem] animate-pulse rounded-xl bg-muted"
        />
      ))}
    </div>
  )
}

export function BatchBrowser() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Everything lives in the URL: a reload (or shared link) keeps the results.
  const search = searchParams.get("search") ?? ""
  const category = searchParams.get("category") ?? ""
  const district = searchParams.get("district") ?? ""
  const sort = searchParams.get("sort") ?? ""
  const page = Math.max(1, Number(searchParams.get("page")) || 1)

  const [result, setResult] = React.useState<FetchState | null>(null)
  const [fetchNonce, setFetchNonce] = React.useState(0)

  const queryKey = JSON.stringify([
    search,
    category,
    district,
    sort,
    page,
    fetchNonce,
  ])

  React.useEffect(() => {
    const controller = new AbortController()
    let cancelled = false

    fetchBatches({ search, category, district, sort, page }, controller.signal)
      .then((batches) => {
        if (!cancelled) setResult({ key: queryKey, data: batches, error: null })
      })
      .catch((caught: unknown) => {
        if (cancelled) return
        if (caught instanceof DOMException && caught.name === "AbortError") return
        setResult({
          key: queryKey,
          data: null,
          error:
            caught instanceof Error
              ? caught.message
              : "Failed to load batches",
        })
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [search, category, district, sort, page, fetchNonce, queryKey])

  // Derived state: a result for another key means the current query is still
  // in flight (previous results stay visible, dimmed, while it loads).
  const isCurrent = result?.key === queryKey
  const data = result?.data ?? null
  const error = isCurrent ? (result?.error ?? null) : null
  const isLoading = !isCurrent

  const updateParams = React.useCallback(
    (changes: Record<string, string>, options: UpdateOptions = {}) => {
      const params = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(changes)) {
        if (value) params.set(key, value)
        else params.delete(key)
      }

      // Challenge 3: applying or changing a filter or search always sends the
      // user back to page 1.
      if (!options.keepPage) params.delete("page")

      const query = params.toString()
      router.push(query ? `${pathname}?${query}` : pathname, {
        scroll: options.scroll ?? false,
      })
    },
    [router, pathname, searchParams]
  )

  const handleSearchChange = React.useCallback(
    (value: string) => updateParams({ search: value }),
    [updateParams]
  )
  const handleCategoryChange = React.useCallback(
    (value: string) => updateParams({ category: value }),
    [updateParams]
  )
  const handleDistrictChange = React.useCallback(
    (value: string) => updateParams({ district: value }),
    [updateParams]
  )
  const handleSortChange = React.useCallback(
    (value: string) => updateParams({ sort: value }),
    [updateParams]
  )
  const handleClear = React.useCallback(
    () =>
      updateParams({
        search: "",
        category: "",
        district: "",
        sort: "",
      }),
    [updateParams]
  )
  const handlePageChange = React.useCallback(
    (nextPage: number) =>
      updateParams(
        { page: nextPage > 1 ? String(nextPage) : "" },
        { keepPage: true, scroll: true }
      ),
    [updateParams]
  )

  const hasActiveFilters = Boolean(search || category || district || sort)
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0
  const start = total > 0 ? (page - 1) * PAGE_SIZE + 1 : 0
  const end = total > 0 ? Math.min(page * PAGE_SIZE, total) : 0

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Harvest batches
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Pre-order the upcoming harvest straight from verified farmer groups.
          Search, filter and sort the open batches below.
        </p>
        {data && total > 0 && (
          <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
            Showing {start.toLocaleString("en-US")}–{end.toLocaleString("en-US")}{" "}
            of {total.toLocaleString("en-US")} batches
          </p>
        )}
      </header>

      <BatchFilters
        search={search}
        category={category}
        district={district}
        sort={sort}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
        onDistrictChange={handleDistrictChange}
        onSortChange={handleSortChange}
        onClear={handleClear}
      />

      <div
        id="batch-results"
        aria-busy={isLoading}
        className={cn(
          "mt-6 transition-opacity duration-200",
          isLoading && data && "opacity-60"
        )}
      >
        {error ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-16 text-center"
          >
            <p className="text-sm font-medium text-foreground">
              {error}
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              We could not load the harvest batches. Make sure the API server is
              running, then try again.
            </p>
            <Button
              variant="outline"
              onClick={() => setFetchNonce((nonce) => nonce + 1)}
              className="rounded-full"
            >
              <RotateCwIcon aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : isLoading && !(data && data.batches.length > 0) ? (
          <ResultsSkeleton />
        ) : data && data.batches.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.batches.map((batch) => (
              <BatchCard key={batch._id} batch={batch} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-16 text-center">
            <SearchXIcon
              className="size-8 text-muted-foreground"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-medium text-foreground">
                {hasActiveFilters
                  ? "No batches match your filters"
                  : "No open harvest batches yet"}
              </p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "Try a different search term, category or district."
                  : "New batches appear here as soon as a farmer group posts one."}
              </p>
            </div>
            {hasActiveFilters && (
              <Button
                variant="outline"
                onClick={handleClear}
                className="rounded-full"
              >
                Clear filters
              </Button>
            )}
          </div>
        )}

        {!error && data && (
          <BatchPagination
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  )
}
