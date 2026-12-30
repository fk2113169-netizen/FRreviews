import "server-only";
import { cookies } from "next/headers";
import { COOKIE_PREFIX, db, setCookie, type Shop, type StaffSession } from "@/lib/access";
import { makeQr, type Qr } from "@/lib/qr";
import { hashKey, randomCode } from "@/lib/secrets";

const SHOP = "w.id, w.name, w.loyalty_on, w.stamps_needed, w.reward, w.daily_stamp_limit";

// ---------- customer ----------

export interface CardState {
  name: string;
  stamps: number;
  needed: number;
  reward: string;
  qr: Qr;
}

/** The shop behind a stamp card stand. */
export async function findCardShop(code: string): Promise<Shop | undefined> {
  const [shop] = await db().query(
    `SELECT ${SHOP} FROM stands s JOIN workspaces w ON w.id = s.workspace_id
     WHERE s.code = $1 AND s.active AND s.kind = 'loyalty' AND w.loyalty_on`,
    [code.toLowerCase()]
  );
  return shop as Shop | undefined;
}

const cardCookie = (shopId: string) => `${COOKIE_PREFIX}fr_card_${shopId.slice(0, 8)}`;

async function rememberCard(shopId: string, key: string) {
  await setCookie(cardCookie(shopId), key, 400);
}

/** The card kept on this phone, with a scan code that changes every two minutes. */
export async function getCard(shop: Shop, origin: string): Promise<CardState | undefined> {
  const key = (await cookies()).get(cardCookie(shop.id))?.value;
  if (!key) return undefined;
  const [card] = await db()`
    SELECT id, name, stamps, scan_code, scan_expires_at > now() + interval '30 seconds' AS fresh
    FROM customers WHERE card_key_hash = ${hashKey(key)} AND workspace_id = ${shop.id}`;
  if (!card) return undefined;

  let scan = card.scan_code;
  if (!card.fresh) {
    scan = randomCode(10);
    await db()`
      UPDATE customers SET scan_code = ${scan}, scan_expires_at = now() + interval '2 minutes'
      WHERE id = ${card.id}`;
  }
  return {
    name: card.name,
    stamps: Math.min(card.stamps, shop.stamps_needed),
    needed: shop.stamps_needed,
    reward: shop.reward,
    qr: makeQr(`${origin}/scan/${scan}`),
  };
}

/** Starts an empty card. Returns false when the number already has a used card. */
export async function joinShop(shop: Shop, name: string, phone: string): Promise<boolean> {
  const key = randomCode(32);
  const [, rows] = await db().transaction([
    db()`DELETE FROM customers
      WHERE workspace_id = ${shop.id} AND visits = 0 AND created_at < now() - interval '7 days'`,
    // An unused card can be started again. A used one can only be moved by staff.
    db()`INSERT INTO customers (workspace_id, name, phone, card_key_hash)
      VALUES (${shop.id}, ${name}, ${phone}, ${hashKey(key)})
      ON CONFLICT (workspace_id, phone)
      DO UPDATE SET name = EXCLUDED.name, card_key_hash = EXCLUDED.card_key_hash, created_at = now()
      WHERE customers.visits = 0
      RETURNING id`,
  ]);
  if (rows.length === 0) return false;
  await rememberCard(shop.id, key);
  return true;
}

/** Uses a move code once. Returns the stand code to open, or undefined. */
export async function moveCard(code: string): Promise<string | undefined> {
  const key = randomCode(32);
  const [card] = await db()`
    UPDATE customers SET card_key_hash = ${hashKey(key)}, move_hash = NULL, scan_code = NULL
    WHERE move_hash = ${hashKey(code)} AND move_expires_at > now()
    RETURNING workspace_id`;
  if (!card) return undefined;
  await rememberCard(card.workspace_id, key);
  const [stand] = await db()`
    SELECT code FROM stands
    WHERE workspace_id = ${card.workspace_id} AND kind = 'loyalty' AND active
    ORDER BY created_at LIMIT 1`;
  return stand?.code;
}

// ---------- staff ----------

export interface StaffCard {
  id: string;
  name: string;
  stamps: number;
  needed: number;
  reward: string;
  canUndo: boolean;
}

export async function findCustomer(
  { shop, staff }: StaffSession,
  by: { scan: string } | { phone: string } | { id: string }
): Promise<StaffCard | undefined> {
  const [column, value] =
    "scan" in by ? ["c.scan_expires_at > now() AND c.scan_code", by.scan]
    : "phone" in by ? ["c.phone", by.phone]
    : ["c.id", by.id];
  const [card] = await db().query(
    `SELECT c.id, c.name, c.stamps,
       COALESCE((SELECT e.staff_id = $3 AND e.undone_at IS NULL AND e.created_at > now() - interval '10 minutes'
         FROM stamp_events e WHERE e.customer_id = c.id ORDER BY e.created_at DESC LIMIT 1), false) AS can_undo
     FROM customers c WHERE c.workspace_id = $1 AND ${column} = $2`,
    [shop.id, value, staff.id]
  );
  if (!card) return undefined;
  return {
    id: card.id,
    name: card.name,
    stamps: Math.min(card.stamps, shop.stamps_needed),
    needed: shop.stamps_needed,
    reward: shop.reward,
    canUndo: card.can_undo,
  };
}

function isRepeat(error: unknown): boolean {
  return (error as { code?: string }).code === "23505";
}

/** Adds a stamp. The rules are inside one statement, so two taps can't slip past them. */
export async function addStamp(
  { shop, staff }: StaffSession,
  customerId: string,
  requestId: string
): Promise<string | undefined> {
  try {
    const rows = await db()`
      WITH today AS (SELECT (now() AT TIME ZONE 'Asia/Karachi')::date AS day), card AS (
        UPDATE customers c SET
          stamps = c.stamps + 1, visits = c.visits + 1, last_visit_at = now(),
          day_stamps = CASE WHEN c.stamp_day = today.day THEN c.day_stamps + 1 ELSE 1 END,
          stamp_day = today.day
        FROM today
        WHERE c.id = ${customerId} AND c.workspace_id = ${shop.id} AND c.stamps < ${shop.stamps_needed}
          AND (c.stamp_day IS DISTINCT FROM today.day OR c.day_stamps < ${shop.daily_stamp_limit})
        RETURNING c.id
      )
      INSERT INTO stamp_events (workspace_id, customer_id, staff_id, action, request_id)
      SELECT ${shop.id}, card.id, ${staff.id}, 'stamp', ${requestId} FROM card
      RETURNING id`;
    if (rows.length) return undefined;
  } catch (error) {
    if (isRepeat(error)) return undefined;
    throw error;
  }
  const card = await findCustomer({ shop, staff }, { id: customerId });
  if (!card) return "Card not found.";
  return card.stamps >= card.needed
    ? "This card is full. Give the reward first."
    : `No more stamps for this card today. The limit is ${shop.daily_stamp_limit} a day.`;
}

export async function giveReward(
  { shop, staff }: StaffSession,
  customerId: string,
  requestId: string
): Promise<string | undefined> {
  try {
    const rows = await db()`
      WITH card AS (
        UPDATE customers SET stamps = 0
        WHERE id = ${customerId} AND workspace_id = ${shop.id} AND stamps >= ${shop.stamps_needed}
        RETURNING id
      )
      INSERT INTO stamp_events (workspace_id, customer_id, staff_id, action, request_id)
      SELECT ${shop.id}, card.id, ${staff.id}, 'reward', ${requestId} FROM card
      RETURNING id`;
    return rows.length ? undefined : "This card isn’t full yet.";
  } catch (error) {
    if (isRepeat(error)) return undefined;
    throw error;
  }
}

/** Takes back the card's newest entry, if this person made it in the last 10 minutes. */
export async function undoLatest(
  { shop, staff }: StaffSession,
  customerId: string
): Promise<string | undefined> {
  const rows = await db()`
    WITH entry AS (
      UPDATE stamp_events SET undone_at = now()
      WHERE id = (SELECT id FROM stamp_events
                  WHERE customer_id = ${customerId} AND workspace_id = ${shop.id}
                  ORDER BY created_at DESC LIMIT 1)
        AND staff_id = ${staff.id} AND undone_at IS NULL AND created_at > now() - interval '10 minutes'
      RETURNING id, customer_id, action
    )
    UPDATE customers c SET
      stamps = CASE entry.action WHEN 'stamp' THEN greatest(c.stamps - 1, 0) ELSE ${shop.stamps_needed}::int END,
      visits = CASE entry.action WHEN 'stamp' THEN greatest(c.visits - 1, 0) ELSE c.visits END,
      day_stamps = CASE entry.action WHEN 'stamp' THEN greatest(c.day_stamps - 1, 0) ELSE c.day_stamps END,
      last_visit_at = (SELECT max(created_at) FROM stamp_events e
                       WHERE e.customer_id = c.id AND e.undone_at IS NULL AND e.id <> entry.id AND e.action = 'stamp')
    FROM entry WHERE c.id = entry.customer_id
    RETURNING c.id`;
  return rows.length ? undefined : "That can’t be undone any more.";
}

/** A code that opens this card on a new phone once, within 10 minutes. */
export async function startMove(
  { shop }: StaffSession,
  customerId: string,
  origin: string
): Promise<Qr | undefined> {
  const code = randomCode(24);
  const rows = await db()`
    UPDATE customers SET move_hash = ${hashKey(code)}, move_expires_at = now() + interval '10 minutes'
    WHERE id = ${customerId} AND workspace_id = ${shop.id} RETURNING id`;
  return rows.length ? makeQr(`${origin}/card/move/${code}`) : undefined;
}

export async function listStaffNames(shopId: string): Promise<{ id: string; name: string }[]> {
  const rows = await db()`
    SELECT id, name FROM staff WHERE workspace_id = ${shopId} AND active ORDER BY lower(name)`;
  return rows as { id: string; name: string }[];
}

export async function countToday({ staff }: StaffSession): Promise<number> {
  const [row] = await db()`
    SELECT count(*)::int AS n FROM stamp_events
    WHERE staff_id = ${staff.id} AND action = 'stamp' AND undone_at IS NULL
      AND (created_at AT TIME ZONE 'Asia/Karachi')::date = (now() AT TIME ZONE 'Asia/Karachi')::date`;
  return row.n;
}
