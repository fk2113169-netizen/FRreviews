import "server-only";
import { createHash, createHmac, randomInt, scrypt, timingSafeEqual, type ScryptOptions } from "crypto";

// No 0, o, 1, l or i, so a code can be read out. Must match scripts/keys.mjs.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

export function randomCode(length: number): string {
  return Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join("");
}

/** For long random secrets only. PINs and passwords need hashPassword. */
export function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

// OWASP's scrypt settings for 16 MB of memory. Must match scripts/keys.mjs.
const COST = { N: 16384, r: 8, p: 5 };

function derive(password: string, salt: string, cost: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 32, cost, (error, key) => (error ? reject(error) : resolve(key)))
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomCode(16);
  return `v2:${salt}:${(await derive(password, salt, COST)).toString("hex")}`;
}

export async function isPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(":");
  // Hashes made before v2 have no version, and used Node's default cost.
  const [salt, hash] = parts[0] === "v2" ? parts.slice(1) : parts;
  const expected = Buffer.from(hash ?? "", "hex");
  const given = await derive(password, salt, parts[0] === "v2" ? COST : {});
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Four numbers are quick to guess from a stolen database, whatever the hash. So
 * PINs are first mixed with a secret that is kept outside the database.
 */
function pepper(pin: string): string {
  const secret = process.env.PIN_SECRET;
  if (!secret || secret.length < 32) throw new Error("PIN_SECRET is not set");
  return createHmac("sha256", secret).update(pin).digest("hex");
}

export const hashPin = async (pin: string) => hashPassword(pepper(pin));
export const isPin = async (pin: string, stored: string) => isPassword(pepper(pin), stored);
