import type { NextRequest } from "next/server";

import { getDb } from "@/lib/mongodb";
import {
  PAGE_SIZE,
  type BatchPage,
  type HarvestBatch,
  type SortKey,
} from "@/lib/harvest";

const SORTS: Record<SortKey, Record<string, 1 | -1>> = {
  newest: { harvestDate: -1, _id: -1 },
  oldest: { harvestDate: 1, _id: 1 },
  "price-asc": { pricePerKg: 1, _id: 1 },
  "price-desc": { pricePerKg: -1, _id: -1 },
};

const SORT_KEYS = new Set(Object.keys(SORTS));

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;

  const search = (params.get("search") ?? "").trim();
  const category = (params.get("category") ?? "").trim();
  const district = (params.get("district") ?? "").trim();
  const rawSort = params.get("sort") ?? "newest";
  const sort: SortKey = SORT_KEYS.has(rawSort) ? (rawSort as SortKey) : "newest";
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  // Build the MongoDB filter from the incoming query params.
  const conditions: Record<string, unknown>[] = [];
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    conditions.push({
      $or: [
        { name: rx },
        { crop: rx },
        { batchCode: rx },
        { location: rx },
        { district: rx },
      ],
    });
  }
  if (category) conditions.push({ category });
  if (district) conditions.push({ district });

  const filter = conditions.length > 0 ? { $and: conditions } : {};

  try {
    const db = await getDb();
    const collection = db.collection<HarvestBatch>("harvest_batches");

    const total = await collection.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    // Clamp out-of-range pages (e.g. filters shrank the result set) to the last page.
    const safePage = Math.min(page, totalPages);

    const items = await collection
      .find(filter, { projection: { _id: 0 } })
      .sort(SORTS[sort])
      .skip((safePage - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .toArray();

    const body: BatchPage = {
      items,
      total,
      page: safePage,
      pageSize: PAGE_SIZE,
      totalPages,
    };

    return Response.json(body);
  } catch (error) {
    console.error("Failed to query harvest batches:", error);
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}
