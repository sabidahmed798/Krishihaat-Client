"use client";

import * as React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
} from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PAGE_SIZE,
  SORT_OPTIONS,
  type BatchPage,
  type HarvestBatch,
  type SortKey,
} from "@/lib/harvest";

const CATEGORY_STYLES: Record<string, { badge: string; gradient: string }> = {
  Fruit: {
    badge: "bg-rose-100 text-rose-700",
    gradient: "linear-gradient(135deg, #0e3a40 0%, #5eead4 100%)",
  },
  "Rice & Grains": {
    badge: "bg-orange-100 text-orange-700",
    gradient: "linear-gradient(135deg, #112a33 0%, #99f6e4 100%)",
  },
  "Honey & Bee": {
    badge: "bg-amber-100 text-amber-800",
    gradient: "linear-gradient(135deg, #14454c 0%, #a7f3d0 100%)",
  },
  Fish: {
    badge: "bg-sky-100 text-sky-700",
    gradient: "linear-gradient(135deg, #0e3a40 0%, #67e8f9 100%)",
  },
  Vegetables: {
    badge: "bg-emerald-100 text-emerald-700",
    gradient: "linear-gradient(135deg, #14532d 0%, #86efac 100%)",
  },
  Spices: {
    badge: "bg-violet-100 text-violet-700",
    gradient: "linear-gradient(135deg, #3f3f46 0%, #c4b5fd 100%)",
  },
};

const SOLD_OUT_GRADIENT = "linear-gradient(135deg, #3f3f46 0%, #a1a1aa 100%)";

const ALL = "all";

function categoryStyle(category: string) {
  return (
    CATEGORY_STYLES[category] ?? {
      badge: "bg-secondary text-secondary-foreground",
      gradient: "linear-gradient(135deg, #0e3a40 0%, #5eead4 100%)",
    }
  );
}

/** Page number list with ellipses: 1 … 4 5 6 … 12 */
function getPageItems(page: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);
  const items: (number | "…")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) items.push("…");
    items.push(p);
    prev = p;
  }
  return items;
}

function BatchCard({ batch }: { batch: HarvestBatch }) {
  const style = categoryStyle(batch.category);
  const soldOut = batch.status === "sold-out";

  return (
    <Card className="gap-2.5 overflow-hidden rounded-xl py-0">
      <div
        className="h-32 w-full shrink-0"
        style={{ background: soldOut ? SOLD_OUT_GRADIENT : style.gradient }}
        aria-hidden
      />
      <div className="flex flex-1 flex-col gap-2 px-4 pb-4">
        <h3 className="text-base leading-snug font-semibold">{batch.name}</h3>
        <div className="flex flex-wrap gap-1.5">
          <Badge className={cn("border-transparent", style.badge)}>
            {batch.category}
          </Badge>
          {soldOut ? (
            <Badge className="border-transparent bg-rose-100 text-rose-700">
              Sold Out
            </Badge>
          ) : batch.tag ? (
            <Badge variant="outline" className="text-muted-foreground">
              {batch.tag}
            </Badge>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">{batch.location}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex flex-col gap-2">
            <div className="text-lg leading-none font-bold">
              ৳{batch.pricePerKg.toLocaleString()}
              <span className="text-sm font-medium">/kg</span>
            </div>
            <Button
              className="rounded-full px-4"
              disabled={soldOut}
              variant={soldOut ? "secondary" : "default"}
            >
              {soldOut ? "Sold Out" : "View Details"}
            </Button>
          </div>
          <span className="pb-1 text-xs text-muted-foreground">
            {batch.quantityKg.toLocaleString()} kg
          </span>
        </div>
      </div>
    </Card>
  );
}

function CardSkeleton() {
  return (
    <Card className="gap-2.5 overflow-hidden rounded-xl py-0">
      <div className="h-32 w-full animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col gap-2 px-4 pb-4">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="h-8 w-24 animate-pulse rounded bg-muted" />
          <div className="h-3 w-14 animate-pulse rounded bg-muted" />
        </div>
      </div>
    </Card>
  );
}

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  const items = getPageItems(page, totalPages);

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-1.5 pt-4"
      aria-label="Pagination"
    >
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeftIcon />
        Previous
      </Button>
      {items.map((item, index) =>
        item === "…" ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1 text-sm text-muted-foreground"
          >
            …
          </span>
        ) : (
          <Button
            key={item}
            variant="ghost"
            size="icon-sm"
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              "rounded-full",
              item === page &&
                "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
            onClick={() => onPageChange(item)}
          >
            {item}
          </Button>
        )
      )}
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRightIcon />
      </Button>
    </nav>
  );
}

export function HarvestBatches() {
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [category, setCategory] = React.useState(ALL);
  const [district, setDistrict] = React.useState(ALL);
  const [sort, setSort] = React.useState<SortKey>("newest");
  const [page, setPage] = React.useState(1);

  const [filters, setFilters] = React.useState<{
    categories: string[];
    districts: string[];
  }>({ categories: [], districts: [] });
  const [data, setData] = React.useState<BatchPage | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  // A request is in flight whenever the current query hasn't resolved yet.
  // (Derived instead of set inside the fetch effect to avoid cascading renders.)
  const queryKey = JSON.stringify([
    debouncedSearch,
    category,
    district,
    sort,
    page,
    reloadKey,
  ]);
  const [resolvedKey, setResolvedKey] = React.useState<string | null>(null);
  const loading = resolvedKey !== queryKey;

  // Load distinct filter options once.
  React.useEffect(() => {
    const controller = new AbortController();
    fetch("/api/batches/filters", { signal: controller.signal })
      .then((res) =>
        res.ok ? res.json() : Promise.reject(new Error("filters failed"))
      )
      .then((body) => setFilters(body))
      .catch((err) => {
        if (err?.name !== "AbortError") console.error(err);
      });
    return () => controller.abort();
  }, []);

  // Debounce the search input before it hits the backend.
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch the current page from the MongoDB-backed API.
  React.useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (category !== ALL) params.set("category", category);
    if (district !== ALL) params.set("district", district);
    params.set("sort", sort);
    params.set("page", String(page));

    fetch(`/api/batches?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((body: BatchPage) => {
        setData(body);
        setError(null);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError("Couldn't load harvest batches. Is the backend running?");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setResolvedKey(
            JSON.stringify([
              debouncedSearch,
              category,
              district,
              sort,
              page,
              reloadKey,
            ])
          );
        }
      });

    return () => controller.abort();
  }, [debouncedSearch, category, district, sort, page, reloadKey]);

  const filtered =
    debouncedSearch.length > 0 || category !== ALL || district !== ALL;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Harvest Batches
        </h1>
        <p className="text-sm text-muted-foreground">
          {filtered
            ? `Showing ${data?.total ?? 0} matching harvest batches`
            : "Showing all of our harvest batches"}
        </p>
      </header>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-64">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // reset to page 1 whenever the search changes
            }}
            placeholder="Search batch or crop"
            aria-label="Search batch or crop"
            className="h-9 pl-8"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value ?? ALL);
              setPage(1); // reset to page 1 whenever a filter changes
            }}
            items={{
              [ALL]: "All categories",
              ...Object.fromEntries(filters.categories.map((c) => [c, c])),
            }}
          >
            <SelectTrigger className="w-44" aria-label="Category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value={ALL}>All categories</SelectItem>
              {filters.categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={district}
            onValueChange={(value) => {
              setDistrict(value ?? ALL);
              setPage(1); // reset to page 1 whenever a filter changes
            }}
            items={{
              [ALL]: "All districts",
              ...Object.fromEntries(filters.districts.map((d) => [d, d])),
            }}
          >
            <SelectTrigger className="w-40" aria-label="District">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value={ALL}>All districts</SelectItem>
              {filters.districts.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="lg:ml-auto">
          <Select
            value={sort}
            onValueChange={(value) => {
              if (value) setSort(value as SortKey);
              setPage(1); // reset to page 1 whenever sorting changes
            }}
            items={Object.fromEntries(
              SORT_OPTIONS.map((o) => [o.value, o.label])
            )}
          >
            <SelectTrigger className="w-52" aria-label="Sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results */}
      {error ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </Button>
        </div>
      ) : loading && !data ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: PAGE_SIZE }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : data && data.items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border py-16 text-center">
          <p className="font-medium">No batches match your filters</p>
          <p className="text-sm text-muted-foreground">
            Try a different search term, category or district.
          </p>
        </div>
      ) : data ? (
        <>
          <div
            className={cn(
              "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
              loading && "opacity-60 transition-opacity"
            )}
          >
            {data.items.map((batch) => (
              <BatchCard key={batch.batchCode} batch={batch} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      ) : null}
    </div>
  );
}
