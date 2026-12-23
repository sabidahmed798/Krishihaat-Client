import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017";
const dbName = process.env.MONGODB_DB ?? "krishihaat-client";

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

export async function getDb(): Promise<Db> {
  if (!global.__mongoClientPromise) {
    const client = new MongoClient(uri);
    global.__mongoClientPromise = client.connect().catch((err) => {
      global.__mongoClientPromise = undefined;
      throw err;
    });
  }
  const client = await global.__mongoClientPromise;
  return client.db(dbName);
}
