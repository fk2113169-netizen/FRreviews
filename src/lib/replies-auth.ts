import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-replies_session" : "replies_session";
export const SESSION_SECONDS = 60 * 60 * 24 * 14;
const MIN_PASSWORD_LENGTH = 12;

/** The page stays locked until a long enough REPLIES_PASSWORD is set. */
function password(): string | undefined {
  const value = process.env.REPLIES_PASSWORD?.trim();
  return value && value.length >= MIN_PASSWORD_LENGTH ? value : undefined;
}

export function isPasswordSet(): boolean {
  return Boolean(password());
}

function same(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function isCorrectPassword(attempt: string): boolean {
  const expected = password();
  return expected !== undefined && same(attempt.trim(), expected);
}

function sign(expires: string, key: string): string {
  return createHmac("sha256", key).update(`replies:${expires}`).digest("hex");
}

/** Signed with the password, so changing the password signs everyone out. */
export function createSession(): string {
  const key = password();
  if (!key) throw new Error("REPLIES_PASSWORD is not set");
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, key)}`;
}

export async function isSignedIn(): Promise<boolean> {
  const key = password();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!key || !token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !same(signature, sign(expires, key))) return false;
  return Number(expires) > Date.now();
}
