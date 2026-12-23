export interface HarvestBatch {
  _id?: unknown;
  /** Human readable batch code, e.g. "HB-1042" */
  batchCode: string;
  /** Display name of the batch, e.g. "Lychee" */
  name: string;
  /** Crop or product, e.g. "Lychee" */
  crop: string;
  category: string;
  district: string;
  /** Short location / provenance line shown on the card */
  location: string;
  /** Optional secondary badge, e.g. "Early Harvest" */
  tag?: string;
  pricePerKg: number;
  quantityKg: number;
  /** ISO date string */
  harvestDate: string;
  status: "available" | "sold-out";
}

export type SortKey = "newest" | "oldest" | "price-asc" | "price-desc";

export interface BatchPage {
  items: HarvestBatch[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FilterOptions {
  categories: string[];
  districts: string[];
}

export const PAGE_SIZE = 9;

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Harvest date: newest" },
  { value: "oldest", label: "Harvest date: oldest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];
