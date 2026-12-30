// Adds a shop and gives each of its stands a permanent code.
// npm run shop:add -- --name "Chai Corner" --google "https://g.page/r/.../review" --phone 03001234567 --stands 2
import { randomInt } from "node:crypto";
import { parseArgs } from "node:util";
import { neon } from "@neondatabase/serverless";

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

// No 0, o, 1, l or i, so a code can be read out over the phone.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const newCode = () => Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
const name = values.name.trim();
const codes = Array.from({ length: count }, newCode);
const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "shop"}-${newCode().slice(0, 4)}`;

const sql = neon(process.env.DATABASE_URL);
await sql`
  WITH shop AS (
    INSERT INTO workspaces (name, slug, google_review_url, owner_phone)
    VALUES (${name}, ${slug}, ${google.href}, ${values.phone ?? null})
    RETURNING id
  )
  INSERT INTO stands (workspace_id, code, label)
  SELECT shop.id, item.code, 'Stand ' || item.n
  FROM shop, unnest(${codes}::text[]) WITH ORDINALITY AS item(code, n)`;

console.log(`Added ${name}. Write one link to each stand or card:`);
for (const code of codes) console.log(`  ${values.site}/r/${code}`);
