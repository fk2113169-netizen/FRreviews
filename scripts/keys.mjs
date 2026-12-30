import { createHash, randomInt, scryptSync } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

// No 0, o, 1, l or i, so a code can be read out over the phone.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

export const randomCode = (length) =>
  Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join("");

/** A secret for an owner's link, and the hash to store. Must match src/lib/owner.ts. */
export function newOwnerKey() {
  const key = randomCode(32);
  return { key, hash: createHash("sha256").update(key).digest("hex") };
}

/** A readable password, and the salted hash to store. Must match src/lib/secrets.ts. */
export function newPassword() {
  const plain = randomCode(12);
  const salt = randomCode(16);
  return {
    password: plain.match(/.{4}/g).join("-"),
    hash: `v2:${salt}:${scryptSync(plain, salt, 32, { N: 16384, r: 8, p: 5 }).toString("hex")}`,
  };
}

/** Keeps a shop's private details in a file that Git ignores, and returns its path. */
export function saveDetails(slug, lines) {
  mkdirSync("private", { recursive: true });
  const path = `private/${slug}.txt`;
  writeFileSync(path, lines.join("\n") + "\n", { flag: "a" });
  return path;
}
