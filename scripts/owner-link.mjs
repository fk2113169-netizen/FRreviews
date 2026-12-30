// Makes a new owner link and password for a shop. The old ones stop working.
// npm run shop:link -- --name "Chai Corner"
import { parseArgs } from "node:util";
import { neon } from "@neondatabase/serverless";
import { newOwnerKey, newPassword, saveDetails } from "./keys.mjs";

const { values } = parseArgs({
  options: {
    name: { type: "string" },
    site: { type: "string", default: "https://frreviews.vercel.app" },
  },
});
const name = values.name?.trim();
if (!process.env.DATABASE_ADMIN_URL || !name) {
  console.error('Needs DATABASE_ADMIN_URL and --name "Shop name" (or its slug).');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_ADMIN_URL);
const shops = await sql`
  SELECT id, name, slug FROM workspaces WHERE lower(name) = lower(${name}) OR slug = ${name}`;
if (shops.length !== 1) {
  console.error(shops.length ? "Several shops have that name. Use a slug:" : "No shop has that name.");
  for (const shop of shops) console.error(`  ${shop.slug}`);
  process.exit(1);
}

const { key, hash } = newOwnerKey();
const login = newPassword();
await sql.transaction([
  sql`UPDATE workspaces
    SET owner_key_hash = ${hash}, owner_password_hash = ${login.hash}, owner_tries = 0, owner_locked_until = NULL
    WHERE id = ${shops[0].id}`,
  sql`DELETE FROM sessions WHERE workspace_id = ${shops[0].id} AND staff_id IS NULL`,
]);
const file = saveDetails(shops[0].slug, [
  "",
  `New owner access, ${new Date().toISOString().slice(0, 10)}. The old link and password stopped working.`,
  "Owner link:     " + `${values.site}/owner/${key}`,
  "Owner password: " + login.password,
]);
console.log(`New owner link and password for ${shops[0].name} are in ${file}`);
