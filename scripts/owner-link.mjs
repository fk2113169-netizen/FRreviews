// Makes a new secret messages link for a shop. The shop's old link stops working.
// npm run shop:link -- --name "Chai Corner"
import { parseArgs } from "node:util";
import { neon } from "@neondatabase/serverless";
import { newOwnerKey } from "./keys.mjs";

const { values } = parseArgs({
  options: {
    name: { type: "string" },
    site: { type: "string", default: "https://frreviews.vercel.app" },
  },
});
const name = values.name?.trim();
if (!process.env.DATABASE_URL || !name) {
  console.error('Needs DATABASE_URL and --name "Shop name" (or its slug).');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const shops = await sql`
  SELECT id, name, slug FROM workspaces WHERE lower(name) = lower(${name}) OR slug = ${name}`;
if (shops.length !== 1) {
  console.error(shops.length ? "Several shops have that name. Use a slug:" : "No shop has that name.");
  for (const shop of shops) console.error(`  ${shop.slug}`);
  process.exit(1);
}

const { key, hash } = newOwnerKey();
await sql`UPDATE workspaces SET owner_key_hash = ${hash} WHERE id = ${shops[0].id}`;
console.log(`Private messages link for ${shops[0].name}. Send it only to the owner:`);
console.log(`  ${values.site}/owner/${key}`);
