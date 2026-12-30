import { createHash, randomInt } from "node:crypto";

// No 0, o, 1, l or i, so a code can be read out over the phone.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

export const randomCode = (length) =>
  Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join("");

/** A secret for an owner's link, and the hash to store. Must match src/lib/owner.ts. */
export function newOwnerKey() {
  const key = randomCode(32);
  return { key, hash: createHash("sha256").update(key).digest("hex") };
}
