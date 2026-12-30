// Adds a shop with a private messages link for its owner, and gives each of its stands a permanent code.
// npm run shop:add -- --name "Chai Corner" --google "https://g.page/r/.../review" --phone 03001234567 --stands 2
import { parseArgs } from "node:util";
import { neon } from "@neondatabase/serverless";
import { newOwnerKey, newPassword, randomCode, saveDetails } from "./keys.mjs";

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

if (!process.env.DATABASE_ADMIN_URL || !values.name?.trim() || !isGoogle || !(count >= 1 && count <= 50)) {
  console.error('Needs DATABASE_ADMIN_URL, --name "Shop", --google "https://… Google review link" and --stands 1 to 50.');
  process.exit(1);
}

const name = values.name.trim();
const codes = Array.from({ length: count }, () => randomCode(8));
const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "shop"}-${randomCode(4)}`;

const { key, hash } = newOwnerKey();
const login = newPassword();

const sql = neon(process.env.DATABASE_ADMIN_URL);
await sql`
  WITH shop AS (
    INSERT INTO workspaces (name, slug, google_review_url, owner_phone, owner_key_hash, owner_password_hash)
    VALUES (${name}, ${slug}, ${google.href}, ${values.phone ?? null}, ${hash}, ${login.hash})
    RETURNING id
  )
  INSERT INTO stands (workspace_id, code, label)
  SELECT shop.id, item.code, 'Stand ' || item.n
  FROM shop, unnest(${codes}::text[]) WITH ORDINALITY AS item(code, n)`;

const file = saveDetails(slug, [
  `${name}, added ${new Date().toISOString().slice(0, 10)}`,
  "",
  "Review stands:",
  ...codes.map((code) => `  ${values.site}/r/${code}`),
  "",
  "Owner link:     " + `${values.site}/owner/${key}`,
  "Owner password: " + login.password,
]);
console.log(`Added ${name}. Its links and the owner's password are in ${file}`);
