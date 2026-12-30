// Adds a shop with a private messages link for its owner, and gives each of its stands a permanent code.
// npm run shop:add -- --name "Chai Corner" --google "https://g.page/r/.../review" --phone 03001234567 --stands 2
import { parseArgs } from "node:util";
import { neon } from "@neondatabase/serverless";
import { newOwnerKey, randomCode } from "./keys.mjs";

const { values } = parseArgs({
  options: {
    name: { type: "string" },
    google: { type: "string" },
    phone: { type: "string" },
    stands: { type: "string", default: "1" },
    site: { type: "string", default: "https://frreviews.vercel.app" },
  },
});
const count = Number(values.stands);
const google = URL.canParse(values.google ?? "") ? new URL(values.google) : undefined;
const googleHosts = ["google.com", "g.page", "goo.gl"];
const isGoogle =
  google?.protocol === "https:" &&
  googleHosts.some((host) => google.hostname === host || google.hostname.endsWith(`.${host}`));

if (!process.env.DATABASE_URL || !values.name?.trim() || !isGoogle || !(count >= 1 && count <= 50)) {
  console.error('Needs DATABASE_URL, --name "Shop", --google "https://… Google review link" and --stands 1 to 50.');
  process.exit(1);
}

const name = values.name.trim();
const codes = Array.from({ length: count }, () => randomCode(8));
const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "shop"}-${randomCode(4)}`;

const { key, hash } = newOwnerKey();

const sql = neon(process.env.DATABASE_URL);
await sql`
  WITH shop AS (
    INSERT INTO workspaces (name, slug, google_review_url, owner_phone, owner_key_hash)
    VALUES (${name}, ${slug}, ${google.href}, ${values.phone ?? null}, ${hash})
    RETURNING id
  )
  INSERT INTO stands (workspace_id, code, label)
  SELECT shop.id, item.code, 'Stand ' || item.n
  FROM shop, unnest(${codes}::text[]) WITH ORDINALITY AS item(code, n)`;

console.log(`Added ${name}. Write one link to each stand or card:`);
for (const code of codes) console.log(`  ${values.site}/r/${code}`);
console.log("Private messages link. Send it only to the owner:");
console.log(`  ${values.site}/owner/${key}`);
