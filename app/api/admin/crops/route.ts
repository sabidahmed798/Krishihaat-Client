import { ObjectId } from "mongodb"

import { CATEGORIES } from "@/lib/batches"
import { getDb } from "@/lib/mongodb"
import { requireRole } from "@/lib/session"

// Admin CRUD for the master crop list. The Express API only serves the
// public active list, so — like Manage Users — mutations go straight to
// Mongo through this admin-gated handler.

const NAME_MAX = 80
const SEASON_MAX = 60

interface CropBody {
  id?: unknown
  name?: unknown
  category?: unknown
  season?: unknown
  isActive?: unknown
}

function readName(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= NAME_MAX ? trimmed : null
}

function readSeason(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, SEASON_MAX) : ""
}

function readCategory(value: unknown): string | null {
  return typeof value === "string" &&
    (CATEGORIES as readonly string[]).includes(value)
    ? value
    : null
}

// The unique index on `name` surfaces as Mongo error code 11000.
function isDuplicateName(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  )
}

function json(message: string, status: number) {
  return Response.json({ success: false, message }, { status })
}

async function readBody(request: Request): Promise<CropBody | null> {
  return (await request.json().catch(() => null)) as CropBody | null
}

// Add a crop. New crops start active so they show up in the Add Batch
// select immediately.
export async function POST(request: Request) {
  await requireRole("admin")

  const body = await readBody(request)

  const name = readName(body?.name)
  if (!name) return json("Enter a crop name.", 400)

  const category = readCategory(body?.category)
  if (!category) return json("Choose a valid category.", 400)

  try {
    const db = await getDb()
    await db.collection("crops").insertOne({
      name,
      category,
      season: readSeason(body?.season),
      isActive: true,
      createdAt: new Date(),
    })
  } catch (error) {
    if (isDuplicateName(error)) {
      return json(`A crop named "${name}" already exists.`, 409)
    }

    console.error("CREATE CROP ERROR:", error)
    return json("Could not add the crop.", 500)
  }

  return Response.json({ success: true, message: `${name} added.` })
}

// Rename a crop, move it to another category, edit its season, or flip
// isActive (the Deactivate / Activate action).
export async function PATCH(request: Request) {
  await requireRole("admin")

  const body = await readBody(request)

  const id = String(body?.id ?? "")
  if (!ObjectId.isValid(id)) return json("Invalid crop id.", 400)

  const $set: Record<string, unknown> = {}

  if (body?.name !== undefined) {
    const name = readName(body.name)
    if (!name) return json("Enter a crop name.", 400)
    $set.name = name
  }

  if (body?.category !== undefined) {
    const category = readCategory(body.category)
    if (!category) return json("Choose a valid category.", 400)
    $set.category = category
  }

  if (body?.season !== undefined) {
    $set.season = readSeason(body.season)
  }

  if (body?.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      return json("isActive must be a boolean.", 400)
    }
    $set.isActive = body.isActive
  }

  if (Object.keys($set).length === 0) return json("Nothing to update.", 400)

  try {
    const db = await getDb()
    const result = await db
      .collection("crops")
      .updateOne({ _id: new ObjectId(id) }, { $set })

    if (result.matchedCount === 0) return json("Crop not found.", 404)
  } catch (error) {
    if (isDuplicateName(error)) return json("That name is already taken.", 409)

    console.error("UPDATE CROP ERROR:", error)
    return json("Could not update the crop.", 500)
  }

  return Response.json({ success: true, message: "Crop updated." })
}

// Hard delete. Batches keep the cropName/category copied onto them at
// creation time, so existing batches are unaffected.
export async function DELETE(request: Request) {
  await requireRole("admin")

  const body = await readBody(request)

  const id = String(body?.id ?? "")
  if (!ObjectId.isValid(id)) return json("Invalid crop id.", 400)

  try {
    const db = await getDb()
    const result = await db
      .collection("crops")
      .deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) return json("Crop not found.", 404)
  } catch (error) {
    console.error("DELETE CROP ERROR:", error)
    return json("Could not delete the crop.", 500)
  }

  return Response.json({ success: true, message: "Crop deleted." })
}
