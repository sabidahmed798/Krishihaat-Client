import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017"
const dbName = process.env.MONGODB_DB ?? "krishihaat-client"

const client = new MongoClient(uri)
const db = client.db(dbName)

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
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
    },
  },
  database: mongodbAdapter(db, { client }),
  plugins: [nextCookies()],
})
