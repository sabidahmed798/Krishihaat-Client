import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"

// const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017"
// const dbName = process.env.MONGODB_DB ?? "krishihaat-client"

// const client = new MongoClient(uri)
// const db = client.db(dbName)

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Missing MONGO_URI environment variable");
}

const client = new MongoClient(uri, {
  maxPoolSize: 10,
});

const clientPromise = client.connect();

const db = (await clientPromise).db("krishihaat-client");

// better-auth rejects every state-changing request (sign-up, sign-in, …)
// whose Origin header isn't trusted, so opening the app as 127.0.0.1 or
// via the LAN address `next dev` prints used to fail with "Invalid origin".
// Trust the local spellings; BETTER_AUTH_TRUSTED_ORIGINS (comma-separated)
// adds anything else, e.g. a tunnel or another device.
const extraTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  // "Continue with Google" on the login/register forms. Google accounts get
  // the default role ("user"); operator/admin roles are only ever assigned
  // through the email+password sign-up form or by an admin.
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      scope: ["email", "profile"],
    },
  },
  trustedOrigins: [
    "http://localhost:*",
    "http://127.0.0.1:*",
    "http://[::1]:*",
    "http://192.168.*.*:*",
    ...extraTrustedOrigins,
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "user",
        returned: true,
        input: true,
        transform: {
          input: (value) => {
            const role = String(value ?? "user").toLowerCase()
            return role === "operator" || role === "admin" ? role : "user"
          },
        },
      },
      // Editable profile details shown on the My Profile page. All optional so
      // accounts created before they existed keep working.
      phone: { type: "string", required: false, returned: true, input: true },
      // The Express API's verifyOperator copies this onto every batch the
      // operator creates, and createBatch rejects accounts without one.
      farmName: {
        type: "string",
        required: false,
        returned: true,
        input: true,
      },
      // Set to true by an admin from the Manage Users page; the API's
      // requireVerifiedOperator blocks batch creation until then.
      // input: false — users must never be able to verify themselves.
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        returned: true,
        input: false,
      },
      district: {
        type: "string",
        required: false,
        returned: true,
        input: true,
      },
      upazila: { type: "string", required: false, returned: true, input: true },
      language: {
        type: "string",
        required: false,
        returned: true,
        input: true,
      },
      preferredCrop: {
        type: "string",
        required: false,
        returned: true,
        input: true,
      },
    },
  },
  database: mongodbAdapter(db, { client }),
  plugins: [nextCookies()],
})
