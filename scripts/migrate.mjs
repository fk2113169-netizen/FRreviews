// Runs new files in db/migrations once each, in order, on the DATABASE_ADMIN_URL database.
import { readdir, readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_ADMIN_URL) {
  console.error("DATABASE_ADMIN_URL is not set.");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_ADMIN_URL);
const folder = new URL("../db/migrations/", import.meta.url);

await sql`CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY, ran_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`ALTER TABLE migrations ENABLE ROW LEVEL SECURITY`;
const done = new Set((await sql`SELECT name FROM migrations`).map((row) => row.name));

for (const name of (await readdir(folder)).filter((file) => file.endsWith(".sql")).sort()) {
  if (done.has(name)) continue;
  const text = (await readFile(new URL(name, folder), "utf8")).replace(/^\s*--.*$/gm, "");
  const statements = text.split(/;\s*$/m).map((part) => part.trim()).filter(Boolean);
  // One transaction: a migration is applied whole or not at all.
  await sql.transaction([
    ...statements.map((statement) => sql.query(statement)),
    sql`INSERT INTO migrations (name) VALUES (${name})`,
  ]);
  console.log(`Ran ${name}`);
}
console.log("Database is up to date.");
