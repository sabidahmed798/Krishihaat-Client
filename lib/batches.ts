// Shared types, constants and the API client for the Harvest Batches page.

// Challenge 3: 9 batches per page. The server reads page + limit from the
// query and answers with the page plus the total count.
export const PAGE_SIZE = 9

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

export interface Batch {
  _id: string
  cropId: string
  cropName: string
  category: string
  title: string
  description: string
  image: string
  district: string
  harvestDate: string
  totalKg: number
  availableKg: number
  pricePerKg: number
  minOrderKg: number
  deliveryCharge: number
  status: "open" | "dispatched" | "delivered" | "cancelled"
  operatorName: string
  operatorEmail: string
  farmName: string
  createdAt: string
}

export interface BatchListResult {
  batches: Batch[]
  total: number
  page: number
  totalPages: number
}

export interface BatchListQuery {
  search?: string
  category?: string
  district?: string
  sort?: string
  page?: number
  /** Page size override; defaults to PAGE_SIZE. */
  limit?: number
}

interface BatchListResponse {
  success: boolean
  message: string
  data: BatchListResult
}

// Challenge 1: everything runs on the server, the filters just travel in the
// query string so a reload keeps the same results.
export async function fetchBatches(
  query: BatchListQuery,
  signal?: AbortSignal
): Promise<BatchListResult> {
  const params = new URLSearchParams()

  if (query.search) params.set("search", query.search)
  if (query.category) params.set("category", query.category)
  if (query.district) params.set("district", query.district)
  if (query.sort) params.set("sort", query.sort)

  params.set("page", String(Math.max(1, query.page ?? 1)))
  params.set("limit", String(query.limit ?? PAGE_SIZE))

  const response = await fetch(`${API_BASE_URL}/api/batches?${params}`, {
    signal,
  })

  if (!response.ok) {
    let message = "Failed to load batches"

    try {
      const body = (await response.json()) as { message?: string }
      if (body?.message) message = body.message
    } catch {
      // Keep the generic message when the body is not JSON.
    }

    throw new Error(message)
  }

  const body = (await response.json()) as BatchListResponse

  if (!body.success || !body.data) {
    throw new Error(body.message || "Failed to load batches")
  }

  return body.data
}

// Thrown when the API answers 404: the id is unknown (or malformed).
export class BatchNotFoundError extends Error {
  constructor(message = "Batch not found") {
    super(message)
    this.name = "BatchNotFoundError"
  }
}

// One batch, used by the View Details page.
export async function fetchBatch(id: string): Promise<Batch> {
  const response = await fetch(
    `${API_BASE_URL}/api/batches/${encodeURIComponent(id)}`
  )

  if (response.status === 404) {
    throw new BatchNotFoundError()
  }

  if (!response.ok) {
    let message = "Failed to load batch"

    try {
      const body = (await response.json()) as { message?: string }
      if (body?.message) message = body.message
    } catch {
      // Keep the generic message when the body is not JSON.
    }

    throw new Error(message)
  }

  const body = (await response.json()) as {
    success: boolean
    message?: string
    data?: Batch
  }

  if (!body.success || !body.data) {
    throw new BatchNotFoundError(body.message || "Batch not found")
  }

  return body.data
}

// Mirrors the crop categories on the server (crop.model.ts enum).
export const CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const

export const DISTRICTS = [
  "Barishal",
  "Bogura",
  "Chattogram",
  "Cumilla",
  "Dinajpur",
  "Faridpur",
  "Jashore",
  "Khulna",
  "Mymensingh",
  "Rajshahi",
  "Rangpur",
  "Sylhet",
  "Tangail",
] as const

export const SORT_OPTIONS = [
  { value: "", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest-asc", label: "Harvest Date: Soonest" },
] as const
