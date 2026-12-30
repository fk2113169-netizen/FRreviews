import "server-only";
import { createHash, timingSafeEqual } from "crypto";

/**
 * Guards the endpoints that other systems call. They stay closed until
 * INGEST_API_KEY is set, and callers must send it as a Bearer token.
 */
export function hasApiKey(req: Request): boolean {
  const expected = process.env.INGEST_API_KEY?.trim();
  if (!expected || expected.length < 24) return false;
  const given = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(given), hash(expected));
}
