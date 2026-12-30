// Makes a new password for the FRreviews orders page, and signs out everyone using the old one.
// npm run admin:password
import { neon } from "@neondatabase/serverless";
import { newPassword, saveDetails } from "./keys.mjs";

if (!process.env.DATABASE_ADMIN_URL) {
  console.error("DATABASE_ADMIN_URL is not set.");
  process.exit(1);
}
const site = process.argv[2] ?? "https://frreviews.vercel.app";
const { password, hash } = newPassword();
const sql = neon(process.env.DATABASE_ADMIN_URL);
await sql.transaction([
  sql`INSERT INTO admin_login (password_hash) VALUES (${hash})
    ON CONFLICT (only_row) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
  sql`DELETE FROM admin_sessions`,
]);
const file = saveDetails(site.includes("localhost") ? "admin-test" : "admin", [
  `Orders page, ${new Date().toISOString().slice(0, 10)}. Any older password stopped working.`,
  `Link:     ${site}/admin`,
  `Password: ${password}`,
  "",
]);
console.log(`The new password is in ${file}`);
