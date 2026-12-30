import "server-only";
import { createHash, randomInt, scrypt, timingSafeEqual } from "crypto";

// No 0, o, 1, l or i, so a code can be read out. Must match scripts/keys.mjs.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

export function randomCode(length: number): string {
  return Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join("");
}

/** For long random secrets only. PINs and passwords need hashPassword. */
export function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 32, (error, key) => (error ? reject(error) : resolve(key)))
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomCode(16);
  return `${salt}:${(await derive(password, salt)).toString("hex")}`;
}

export async function isPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  const expected = Buffer.from(hash ?? "", "hex");
  const given = await derive(password, salt);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
