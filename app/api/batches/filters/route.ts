import { getDb } from "@/lib/mongodb";
import type { FilterOptions } from "@/lib/harvest";

/** Distinct category / district values used to populate the filter dropdowns. */
export async function GET(): Promise<Response> {
  try {
    const db = await getDb();
    const collection = db.collection("harvest_batches");

    const [categories, districts] = await Promise.all([
      collection.distinct("category"),
      collection.distinct("district"),
    ]);

    const body: FilterOptions = {
      categories: (categories as string[])
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
      districts: (districts as string[])
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    };

    return Response.json(body);
  } catch (error) {
    console.error("Failed to load filter options:", error);
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}
