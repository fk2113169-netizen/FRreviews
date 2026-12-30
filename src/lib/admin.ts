import "server-only";
import { cookies } from "next/headers";
import { COOKIE_PREFIX, db, setCookie } from "@/lib/access";
import { sql } from "@/lib/db";
import { hashKey, isPassword, randomCode } from "@/lib/secrets";

// The FRreviews team's own login. Separate from every shop's.
const COOKIE = `${COOKIE_PREFIX}fr_admin`;
const DAYS = 14;

async function token(): Promise<string | undefined> {
  const value = (await cookies()).get(COOKIE)?.value;
  return value && /^[a-z0-9]{32}$/.test(value) ? hashKey(value) : undefined;
}

export async function isAdmin(): Promise<boolean> {
  const hash = await token();
  if (!sql || !hash) return false;
  const rows = await sql`SELECT 1 FROM admin_sessions WHERE token_hash = ${hash} AND expires_at > now()`;
  return rows.length === 1;
}

export async function signInAdmin(password: string): Promise<boolean> {
  const [row] = await db()`SELECT password_hash FROM admin_login`;
  const clean = password.toLowerCase().replace(/[\s-]/g, "");
  if (!row || !(await isPassword(clean, row.password_hash))) return false;
  const key = randomCode(32);
  await db().transaction([
    db()`DELETE FROM admin_sessions WHERE expires_at < now()`,
    db()`INSERT INTO admin_sessions (token_hash, expires_at)
      VALUES (${hashKey(key)}, now() + make_interval(days => ${DAYS}))`,
  ]);
  await setCookie(COOKIE, key, DAYS);
  return true;
}

export async function signOutAdmin() {
  const hash = await token();
  if (hash) await db()`DELETE FROM admin_sessions WHERE token_hash = ${hash}`;
  await setCookie(COOKIE, "", 0);
}
