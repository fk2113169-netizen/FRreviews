import "server-only";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { hashKey, isPassword, isPin, randomCode } from "@/lib/secrets";

// Two locks for each private window. The secret link marks the device as
// belonging to one shop. The PIN or password then says who is using it.
// Every shop id comes from here, never from what the browser sends.

export interface Shop {
  id: string;
  name: string;
  loyalty_on: boolean;
  stamps_needed: number;
  reward: string;
  daily_stamp_limit: number;
}

export interface StaffSession {
  shop: Shop;
  staff: { id: string; name: string };
}

// Browsers only accept __Host- cookies over HTTPS, from this exact site.
export const COOKIE_PREFIX = process.env.NODE_ENV === "production" ? "__Host-" : "";

export const COOKIES = {
  staffLink: `${COOKIE_PREFIX}fr_staff_link`,
  staff: `${COOKIE_PREFIX}fr_staff`,
  ownerLink: `${COOKIE_PREFIX}fr_owner_link`,
  owner: `${COOKIE_PREFIX}fr_owner`,
} as const;

const DAY = 60 * 60 * 24;
const KEY = /^[a-z0-9]{32}$/;
export const MAX_PIN_TRIES = 3;
const MAX_PASSWORD_TRIES = 8;

export function db() {
  if (!sql) throw new Error("DATABASE_URL is not set");
  return sql;
}

export async function setCookie(name: string, value: string, days: number) {
  (await cookies()).set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: days * DAY,
  });
}

async function readKey(name: string): Promise<string | undefined> {
  const value = (await cookies()).get(name)?.value;
  return value && KEY.test(value) ? hashKey(value) : undefined;
}

/** Checks a secret link and remembers it on this device. */
export async function openLink(kind: "staff" | "owner", key: string): Promise<boolean> {
  if (!sql || !KEY.test(key)) return false;
  const hash = hashKey(key);
  const [shop] =
    kind === "staff"
      ? await sql`SELECT 1 FROM workspaces WHERE staff_key_hash = ${hash} AND loyalty_on`
      : await sql`SELECT 1 FROM workspaces WHERE owner_key_hash = ${hash}`;
  if (!shop) return false;
  await setCookie(kind === "staff" ? COOKIES.staffLink : COOKIES.ownerLink, key, 365);
  return true;
}

/** The shop this device was opened for, before anyone signs in. */
export async function deviceShop(kind: "staff" | "owner"): Promise<Shop | undefined> {
  const hash = await readKey(kind === "staff" ? COOKIES.staffLink : COOKIES.ownerLink);
  if (!sql || !hash) return undefined;
  const [shop] =
    kind === "staff"
      ? await sql`SELECT id, name, loyalty_on, stamps_needed, reward, daily_stamp_limit
          FROM workspaces WHERE staff_key_hash = ${hash} AND loyalty_on`
      : await sql`SELECT id, name, loyalty_on, stamps_needed, reward, daily_stamp_limit
          FROM workspaces WHERE owner_key_hash = ${hash}`;
  return shop as Shop | undefined;
}

export async function currentStaff(): Promise<StaffSession | undefined> {
  const shop = await deviceShop("staff");
  const token = shop && (await readKey(COOKIES.staff));
  if (!token) return undefined;
  // Each use keeps the window open for another 30 minutes, up to 12 hours in all.
  const [staff] = await db()`
    UPDATE sessions s SET expires_at = now() + interval '30 minutes'
    FROM staff p
    WHERE s.token_hash = ${token} AND s.workspace_id = ${shop.id} AND s.expires_at > now()
      AND s.created_at > now() - interval '12 hours' AND p.id = s.staff_id AND p.active
    RETURNING p.id, p.name`;
  return staff ? { shop, staff: staff as { id: string; name: string } } : undefined;
}

export async function currentOwner(): Promise<Shop | undefined> {
  const shop = await deviceShop("owner");
  const token = shop && (await readKey(COOKIES.owner));
  if (!token) return undefined;
  const [session] = await db()`
    SELECT 1 FROM sessions
    WHERE token_hash = ${token} AND workspace_id = ${shop.id} AND staff_id IS NULL AND expires_at > now()`;
  return session ? shop : undefined;
}

export type SignInResult = { ok: true } | { ok: false; error: string };

export async function signInStaff(staffId: string, pin: string): Promise<SignInResult> {
  const shop = await deviceShop("staff");
  if (!shop) return { ok: false, error: "Open the staff link from your owner first." };
  // Counts the try before checking it, so guesses sent together can't get extra goes.
  const [staff] = await db()`
    UPDATE staff SET tries = tries + 1
    WHERE id = ${staffId} AND workspace_id = ${shop.id} AND active AND tries < ${MAX_PIN_TRIES}
    RETURNING id, name, pin_hash, tries`;
  if (!staff) return { ok: false, error: "This name is locked. Only the owner can unlock it." };
  if (!(await isPin(pin, staff.pin_hash))) {
    const left = MAX_PIN_TRIES - staff.tries;
    return {
      ok: false,
      error: left
        ? `Wrong PIN. ${left} ${left === 1 ? "try" : "tries"} left.`
        : `${staff.name} is locked. Only the owner can unlock it.`,
    };
  }
  const token = randomCode(32);
  await db().transaction([
    db()`UPDATE staff SET tries = 0 WHERE id = ${staff.id}`,
    db()`DELETE FROM sessions WHERE expires_at < now()`,
    db()`INSERT INTO sessions (token_hash, workspace_id, staff_id, expires_at)
      VALUES (${hashKey(token)}, ${shop.id}, ${staff.id}, now() + interval '30 minutes')`,
  ]);
  await setCookie(COOKIES.staff, token, 1);
  return { ok: true };
}

export async function signInOwner(password: string): Promise<SignInResult> {
  const shop = await deviceShop("owner");
  if (!shop) return { ok: false, error: "Open your private owner link first." };
  const [row] = await db()`
    UPDATE workspaces SET
      owner_tries = CASE WHEN owner_locked_until < now() THEN 1 ELSE owner_tries + 1 END,
      owner_locked_until = CASE
        WHEN (CASE WHEN owner_locked_until < now() THEN 1 ELSE owner_tries + 1 END) >= ${MAX_PASSWORD_TRIES}
        THEN now() + interval '15 minutes' END
    WHERE id = ${shop.id} AND (owner_locked_until IS NULL OR owner_locked_until < now())
    RETURNING owner_password_hash`;
  if (!row) return { ok: false, error: "Too many wrong tries. Wait 15 minutes." };
  const clean = password.toLowerCase().replace(/[\s-]/g, "");
  if (!row.owner_password_hash || !(await isPassword(clean, row.owner_password_hash))) {
    return { ok: false, error: "That password isn’t right." };
  }
  const token = randomCode(32);
  await db().transaction([
    db()`UPDATE workspaces SET owner_tries = 0, owner_locked_until = NULL WHERE id = ${shop.id}`,
    db()`INSERT INTO sessions (token_hash, workspace_id, expires_at)
      VALUES (${hashKey(token)}, ${shop.id}, now() + interval '14 days')`,
  ]);
  await setCookie(COOKIES.owner, token, 14);
  return { ok: true };
}

/** Ends the session on the server too, so a copied cookie stops working. */
export async function signOut(kind: "staff" | "owner") {
  const name = COOKIES[kind];
  const token = await readKey(name);
  if (token) await db()`DELETE FROM sessions WHERE token_hash = ${token}`;
  await setCookie(name, "", 0);
}
