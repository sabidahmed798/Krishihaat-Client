import { ObjectId } from "mongodb"

import { getDb } from "@/lib/mongodb"
import { requireRole } from "@/lib/session"

// Admin-only: flips a user's isVerified flag. The Express API's
// requireVerifiedOperator reads this before allowing batch creation.
// isVerified is input:false in better-auth, so this direct write is the only
// way it ever changes.
export async function PATCH(request: Request) {
  const session = await requireRole("admin")

  if (!session) {
    return Response.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
    )
  }

  const body = (await request.json().catch(() => null)) as {
    userId?: unknown
    isVerified?: unknown
  } | null

  const userId = String(body?.userId ?? "")

  if (!ObjectId.isValid(userId)) {
    return Response.json(
      { success: false, message: "Invalid user id." },
      { status: 400 }
    )
  }

  if (typeof body?.isVerified !== "boolean") {
    return Response.json(
      { success: false, message: "isVerified must be a boolean." },
      { status: 400 }
    )
  }

  try {
    const db = await getDb()
    const result = await db
      .collection("user")
      .updateOne(
        { _id: new ObjectId(userId) },
        { $set: { isVerified: body.isVerified } }
      )

    if (result.matchedCount === 0) {
      return Response.json(
        { success: false, message: "User not found." },
        { status: 404 }
      )
    }

    return Response.json({ success: true })
  } catch (error) {
    console.error("Failed to update user verification:", error)
    return Response.json(
      { success: false, message: "Could not update the user." },
      { status: 500 }
    )
  }
}
