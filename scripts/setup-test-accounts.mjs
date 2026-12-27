/**
 * One-time test-data setup after the auth wiring:
 *
 * 1. Verifies the two operators with active sessions (they were blocked by
 *    requireVerifiedOperator with 403 and had no farm name for createBatch).
 * 2. Registers demo-farmer@krishihaat.test through the real better-auth
 *    sign-up endpoint (proves the farmName fix works) so the 26 seeded
 *    batches — owned by that email — are reachable in My Batches.
 * 3. Registers an admin account: the register form can only create
 *    operators/buyers, so without one nobody could ever reach Manage Users
 *    to verify farmer groups.
 *
 *   node scripts/setup-test-accounts.mjs
 */
import { MongoClient } from "mongodb"

const CLIENT = "http://localhost:3000"
const MONGODB_URI =
  "mongodb+srv://krishihaat:kpzZlu55BDB6TqkI@cluster0.hrwcayv.mongodb.net/krishihaat-client"

const ACTIVE_OPERATORS = [
  { email: "pokaxobywu@mailinator.com", farmName: "Robbins Farm Group" },
  { email: "gyjijepof@mailinator.com", farmName: "Torres Farm Group" },
]

const SIGNUPS = [
  {
    name: "Demo Farmer",
    email: "demo-farmer@krishihaat.test",
    password: "Demo@12345",
    role: "operator",
    farmName: "KrishiHaat Demo Farm",
  },
  {
    name: "KrishiHaat Admin",
    email: "admin@krishihaat.test",
    password: "Admin@12345",
    role: "admin",
    farmName: "",
  },
]

async function signUp(account) {
  const response = await fetch(`${CLIENT}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // better-auth rejects sign-ups without an Origin (CSRF check).
      Origin: CLIENT,
    },
    body: JSON.stringify(account),
  })

  const body = await response.json().catch(() => null)

  if (response.ok) {
    console.log(`SIGNUP OK   ${account.email} (role=${account.role})`)
    return true
  }

  // 422 = email already registered, which is fine on re-runs.
  const message = body?.message ?? JSON.stringify(body)
  if (String(message).toLowerCase().includes("already")) {
    console.log(`SIGNUP SKIP ${account.email} (already exists)`)
    return true
  }

  console.log(`SIGNUP FAIL ${account.email} :: ${message}`)
  return false
}

async function main() {
  const client = new MongoClient(MONGODB_URI)
  await client.connect()
  const users = client.db("krishihaat-client").collection("user")

  // 1. Unblock the operators that are already signed in.
  for (const op of ACTIVE_OPERATORS) {
    const result = await users.updateOne(
      { email: op.email },
      { $set: { isVerified: true, farmName: op.farmName } }
    )
    console.log(
      result.matchedCount === 1
        ? `VERIFY OK   ${op.email} (farmName: ${op.farmName})`
        : `VERIFY FAIL ${op.email} (user not found)`
    )
  }

  // 2 + 3. Create the missing accounts through the real sign-up endpoint.
  let allOk = true
  for (const account of SIGNUPS) {
    allOk = (await signUp(account)) && allOk
  }

  // Sign-ups land unverified by design; these two are demo infrastructure.
  for (const account of SIGNUPS) {
    const result = await users.updateOne(
      { email: account.email },
      { $set: { isVerified: true } }
    )
    console.log(
      result.matchedCount === 1
        ? `VERIFY OK   ${account.email}`
        : `VERIFY SKIP ${account.email} (not created)`
    )
  }

  // Sanity: farmName made it through sign-up (the register fix).
  const demo = await users.findOne(
    { email: "demo-farmer@krishihaat.test" },
    { projection: { email: 1, farmName: 1, role: 1, isVerified: 1 } }
  )
  console.log(
    `DEMO USER   ${demo?.email} | role=${demo?.role} | farmName=${
      demo?.farmName ?? "(missing)"
    } | isVerified=${demo?.isVerified}`
  )

  await client.close()
  if (!allOk) process.exitCode = 1
}

main().catch((error) => {
  console.error("SETUP FAILED:", error)
  process.exitCode = 1
})
