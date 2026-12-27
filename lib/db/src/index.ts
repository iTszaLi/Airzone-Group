import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

/**
 * False when DATABASE_URL is missing. Importing this package never throws, so the API can still answer
 * and email enquiries without a database; check this flag before querying.
 */
export const databaseConfigured = Boolean(process.env.DATABASE_URL);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Give up quickly when the database is unreachable, so an enquiry can still go out by email.
  connectionTimeoutMillis: 5_000,
  query_timeout: 8_000,
});
// An idle connection dropped by the server must not crash the process.
pool.on("error", () => {});
export const db = drizzle(pool, { schema });

export * from "./schema";
