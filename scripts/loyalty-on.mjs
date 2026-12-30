// Turns on stamp cards for a shop and makes its stamp card stands.
// npm run shop:loyalty -- --name "Chai Corner" --reward "Free chai" --stamps 10 --stands 1
import { parseArgs } from "node:util";
import { neon } from "@neondatabase/serverless";
import { randomCode, saveDetails } from "./keys.mjs";

const { values } = parseArgs({
  options: {
    name: { type: "string" },
    reward: { type: "string", default: "Free coffee" },
    stamps: { type: "string", default: "10" },
    daily: { type: "string", default: "3" },
    stands: { type: "string", default: "1" },
    site: { type: "string", default: "https://frreviews.vercel.app" },
  },
});
const name = values.name?.trim();
const reward = values.reward.trim();
const [stamps, daily, count] = [values.stamps, values.daily, values.stands].map(Number);
const between = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
if (
  !process.env.DATABASE_ADMIN_URL || !name || !reward || reward.length > 60 ||
  !between(stamps, 3, 20) || !between(daily, 1, 20) || !between(count, 1, 50)
) {
  console.error('Needs DATABASE_ADMIN_URL and --name "Shop". Optional: --reward, --stamps 3 to 20, --daily 1 to 20, --stands 1 to 50.');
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

const [shop] = shops;
const codes = Array.from({ length: count }, () => randomCode(8));
await sql.transaction([
  sql`UPDATE workspaces
    SET loyalty_on = true, reward = ${reward}, stamps_needed = ${stamps}, daily_stamp_limit = ${daily}
    WHERE id = ${shop.id}`,
  sql`INSERT INTO stands (workspace_id, code, label, kind)
    SELECT ${shop.id}, item.code, 'Stamp card stand ' || item.n, 'loyalty'
    FROM unnest(${codes}::text[]) WITH ORDINALITY AS item(code, n)`,
]);
const file = saveDetails(shop.slug, [
  "",
  `Stamp cards on, ${new Date().toISOString().slice(0, 10)}: ${reward} after ${stamps} stamps`,
  "Stamp card stands:",
  ...codes.map((code) => `  ${values.site}/r/${code}`),
]);
console.log(`Stamp cards are on for ${shop.name}. The stand links are in ${file}`);
