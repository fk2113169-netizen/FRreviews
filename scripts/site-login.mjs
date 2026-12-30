// Gives the website its own database login, which can only do what the site needs.
// It can't change tables, delete orders or stamp history, or alter prices, so a
// bug in the site can't be used to do those things. Runs after every migration.
import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const ALLOWED = {
  workspaces: ["SELECT", "UPDATE (owner_tries, owner_locked_until, staff_key_hash)"],
  stands: ["SELECT", "UPDATE (google_taps)"],
  review_requests: ["SELECT", "INSERT", "UPDATE (status, clicked_at, completed_at, rating_selected)"],
  private_feedback: ["SELECT", "INSERT", "UPDATE (resolution_status)"],
  webhook_logs: ["SELECT (id)", "INSERT"],
  staff: ["SELECT", "INSERT", "UPDATE (tries, pin_hash, active)"],
  sessions: ["SELECT", "INSERT", "UPDATE (expires_at)", "DELETE"],
  customers: ["SELECT", "INSERT", "UPDATE", "DELETE"],
  stamp_events: ["SELECT", "INSERT", "UPDATE (undone_at)"],
  rate_limits: ["SELECT", "INSERT", "UPDATE", "DELETE"],
  // request_id is rewritten with the same value when a form is sent twice.
  orders: ["SELECT", "INSERT", "UPDATE (status, updated_at, request_id)"],
  admin_login: ["SELECT"],
  admin_sessions: ["SELECT", "INSERT", "DELETE"],
};

const owner = process.env.DATABASE_ADMIN_URL;
if (!owner) {
  console.error("DATABASE_ADMIN_URL is not set.");
  process.exit(1);
}
const url = new URL(owner);
const database = url.pathname.slice(1);
const role = `frreviews_site_${database.replace(/\W/g, "_")}`;
const sql = neon(owner);
const run = (statements) => sql.transaction(statements.map((statement) => sql.query(statement)));

const [exists] = await sql`SELECT 1 FROM pg_roles WHERE rolname = ${role}`;
const renew = process.argv.includes("--new-password");
if (!exists || renew) {
  // Hex only, so it is safe inside the statement and the address.
  const password = randomBytes(32).toString("hex");
  await sql.query(`${exists ? "ALTER" : "CREATE"} ROLE ${role} LOGIN PASSWORD '${password}'`);
  url.username = role;
  url.password = password;
  url.searchParams.set("sslmode", "require");
  const { writeFileSync } = await import("node:fs");
  const file = `.env.${database}.site.local`;
  writeFileSync(file, url.href);
  console.log(`Made the site login ${role}. Its address is in ${file}`);
}

const tables = Object.keys(ALLOWED);
await run([
  `ALTER ROLE ${role} SET statement_timeout = '15s'`,
  // Neither the public nor another database's login can connect here.
  `REVOKE ALL ON DATABASE "${database}" FROM PUBLIC`,
  `GRANT CONNECT ON DATABASE "${database}" TO ${role}`,
  `REVOKE ALL ON SCHEMA public FROM PUBLIC`,
  `GRANT USAGE ON SCHEMA public TO ${role}`,
  `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, ${role}`,
  ...tables.flatMap((table) => [
    // Clears old column permissions too, before giving today's.
    ...ALLOWED[table].map((permission) => `GRANT ${permission} ON ${table} TO ${role}`),
    `DROP POLICY IF EXISTS site ON ${table}`,
    `CREATE POLICY site ON ${table} TO ${role} USING (true) WITH CHECK (true)`,
  ]),
]);
const missing = await sql`
  SELECT relname FROM pg_class
  WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND (NOT relrowsecurity OR relname <> ALL(${[...tables, "migrations"]}))`;
if (missing.length) {
  console.error("These tables aren't protected yet. Add them to scripts/site-login.mjs:", missing.map((t) => t.relname).join(", "));
  process.exit(1);
}
console.log("The site login has only the permissions it needs.");
