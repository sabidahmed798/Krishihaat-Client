/**
 * Browser-equivalent proof of the operator flow: signs in through the real
 * better-auth endpoint, then drives the same requests the UI makes —
 * My Batches page (server-side apiFetch), Add Batch proxy, status proxy.
 *
 *   node scripts/ui-flow-test.mjs
 */
const CLIENT = "http://localhost:3000"
const EMAIL = "demo-farmer@krishihaat.test"
const PASSWORD = "Demo@12345"

let failures = 0

function check(label, condition, detail) {
  if (condition) {
    console.log(`PASS  ${label}`)
  } else {
    failures += 1
    console.log(`FAIL  ${label}${detail ? ` :: ${detail}` : ""}`)
  }
}

async function main() {
  // --- Sign in exactly like the login form does
  const signIn = await fetch(`${CLIENT}/api/auth/sign-in/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: CLIENT,
    },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  check(`sign-in -> ${signIn.status}`, signIn.status === 200)

  const cookie = (signIn.headers.getSetCookie?.() ?? [])
    .map((c) => c.split(";")[0])
    .join("; ")
  check("session cookie issued", cookie.length > 0)

  // --- My Batches page, server-rendered with the session cookie
  const page = await fetch(`${CLIENT}/dashboard/batches`, {
    headers: { Cookie: cookie },
    redirect: "manual",
  })
  const html = await page.text()
  check(`GET /dashboard/batches -> ${page.status}`, page.status === 200)
  check(
    "page shows seeded batch rows",
    html.includes("Himsagar Mango") && html.includes("My batches")
  )

  // --- Crop for the Add Batch form
  const cropsRes = await fetch("http://localhost:5000/api/crops")
  const crops = (await cropsRes.json()).data ?? []
  const crop = crops.find((c) => c.name === "Lychee")
  check("crop available for the form", Boolean(crop))
  if (!crop) throw new Error("no crop")

  // --- Add Batch through the Next proxy (session -> Bearer -> Express)
  const title = `Proxy flow check ${Date.now()}`
  const create = await fetch(`${CLIENT}/api/operator/batches`, {
    method: "POST",
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify({
      cropId: crop._id,
      title,
      description: "Created by scripts/ui-flow-test.mjs",
      image: "https://picsum.photos/seed/proxy-flow/640/420",
      district: "Rangpur",
      harvestDate: "2027-07-15",
      totalKg: 500,
      pricePerKg: 180,
      minOrderKg: 5,
      deliveryCharge: 90,
    }),
  })
  const created = await create.json().catch(() => null)
  check(`POST /api/operator/batches -> ${create.status} (want 201)`, create.status === 201, JSON.stringify(created))
  const batchId = created?.data?._id
  check("created batch returned", Boolean(batchId))
  if (!batchId) throw new Error("no batch created")

  // --- Status transition through the status proxy
  const status = await fetch(`${CLIENT}/api/operator/batches/${batchId}/status`, {
    method: "PATCH",
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ status: "dispatched" }),
  })
  check(`PATCH status -> ${status.status} (want 200)`, status.status === 200)

  // --- The new batch shows on My Batches after the transition
  const page2 = await fetch(`${CLIENT}/dashboard/batches`, {
    headers: { Cookie: cookie },
  })
  const html2 = await page2.text()
  check("new batch listed on My Batches", html2.includes(title))

  // --- Negative: a buyer session must not reach the proxy
  const buyerSignIn = await fetch(`${CLIENT}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: CLIENT },
    body: JSON.stringify({
      email: "ninutoh@mailinator.com",
      password: "Password123!",
    }),
  })
  if (buyerSignIn.status === 200) {
    const buyerCookie = (buyerSignIn.headers.getSetCookie?.() ?? [])
      .map((c) => c.split(";")[0])
      .join("; ")
    const denied = await fetch(`${CLIENT}/api/operator/batches`, {
      method: "POST",
      headers: { Cookie: buyerCookie, "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })
    check(`buyer blocked by proxy -> ${denied.status} (want 403)`, denied.status === 403)
  } else {
    console.log(`SKIP  buyer sign-in -> ${buyerSignIn.status} (unknown password, skip negative)`)
  }

  console.log(
    `\n${failures === 0 ? "ALL UI FLOW TESTS PASSED" : `${failures} TEST(S) FAILED`}`
  )
  if (failures > 0) process.exitCode = 1
}

main().catch((error) => {
  console.error("UI FLOW RUN FAILED:", error)
  process.exitCode = 1
})
