import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema.js";
import { env } from "../config/env.js";

export const client = createClient({
  url: env.DATABASE_URL,
  authToken: env.DATABASE_AUTH_TOKEN || undefined,
});

export const db = drizzle({
  client,
  schema,
});

export async function withWriteTransaction(callback) {
  const transaction = await client.transaction("write");

  const txDb = drizzle({
    client: transaction,
    schema,
  });

  try {
    const result = await callback(txDb);
    await transaction.commit();
    return result;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
