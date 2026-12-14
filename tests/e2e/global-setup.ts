import "dotenv/config";
import { Client } from "pg";

/**
 * Before the browser tests: clear the rate-limit counters, otherwise running the
 * suite a few times in a row would (correctly!) lock our test logins out.
 */
export default async function globalSetup() {
  if (process.env.NODE_ENV === "production") throw new Error("Never run e2e tests against production");
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query('DELETE FROM "RateLimit"');
  await client.end();
}
