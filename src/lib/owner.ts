import "server-only";
import { db, MAX_PIN_TRIES, type Shop } from "@/lib/access";
import { hashKey, hashPassword, randomCode } from "@/lib/secrets";

export interface OwnerMessage {
  id: string;
  customerName: string;
  customerContact: string;
  rating: number;
  message: string;
  done: boolean;
  createdAt: string;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Every new message, then the latest finished ones. */
export async function listMessages(shopId: string): Promise<OwnerMessage[]> {
  const rows = await db()`
    (SELECT id, customer_name, customer_contact, rating, message, created_at, false AS done
     FROM private_feedback
     WHERE workspace_id = ${shopId} AND resolution_status IN ('OPEN', 'IN_PROGRESS')
     ORDER BY created_at DESC LIMIT 500)
    UNION ALL
    (SELECT id, customer_name, customer_contact, rating, message, created_at, true
     FROM private_feedback
     WHERE workspace_id = ${shopId} AND resolution_status IN ('RESOLVED', 'DISMISSED')
     ORDER BY created_at DESC LIMIT 100)`;
  return rows.map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    customerContact: row.customer_contact,
    rating: row.rating,
    message: row.message,
    done: row.done,
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

/** Only changes a message that belongs to this shop. Returns false otherwise. */
export async function setMessageDone(shopId: string, id: string, done: boolean): Promise<boolean> {
  if (!UUID.test(id)) return false;
  const rows = await db()`
    UPDATE private_feedback SET resolution_status = ${done ? "RESOLVED" : "OPEN"}
    WHERE id = ${id} AND workspace_id = ${shopId}
    RETURNING id`;
  return rows.length === 1;
}

// ---------- loyalty ----------

const KARACHI = "Asia/Karachi";

export interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  visits: number;
  daysAway: number;
}

export interface Overview {
  visits: number;
  rewards: number;
  away: CustomerRow[];
  regulars: CustomerRow[];
}

export async function getOverview(shopId: string): Promise<Overview> {
  const q = db();
  const [[month], away, regulars] = await q.transaction([
    q`SELECT count(*) FILTER (WHERE action = 'stamp')::int AS visits,
        count(*) FILTER (WHERE action = 'reward')::int AS rewards
      FROM stamp_events
      WHERE workspace_id = ${shopId} AND undone_at IS NULL
        AND created_at >= date_trunc('month', now() AT TIME ZONE ${KARACHI}) AT TIME ZONE ${KARACHI}`,
    q`SELECT id, name, phone, visits, extract(day FROM now() - last_visit_at)::int AS "daysAway"
      FROM customers
      WHERE workspace_id = ${shopId} AND visits >= 3 AND last_visit_at < now() - interval '30 days'
      ORDER BY visits DESC LIMIT 50`,
    q`SELECT id, name, phone, visits, extract(day FROM now() - last_visit_at)::int AS "daysAway"
      FROM customers
      WHERE workspace_id = ${shopId} AND visits > 0 AND last_visit_at >= now() - interval '30 days'
      ORDER BY visits DESC, last_visit_at DESC LIMIT 50`,
  ]);
  return {
    visits: month.visits,
    rewards: month.rewards,
    away: away as CustomerRow[],
    regulars: regulars as CustomerRow[],
  };
}

export interface StaffRow {
  id: string;
  name: string;
  locked: boolean;
  stampsToday: number;
}

export interface DayRow {
  day: string;
  name: string;
  stamps: number;
  rewards: number;
  undone: number;
}

export interface HistoryRow {
  id: string;
  staff: string;
  customer: string;
  action: "stamp" | "reward";
  at: string;
  undone: boolean;
}

export interface QuickStamps {
  staff: string;
  customer: string;
  day: string;
}

export interface StaffReport {
  staff: StaffRow[];
  days: DayRow[];
  history: HistoryRow[];
  quick: QuickStamps[];
}

export async function getStaffReport(shopId: string): Promise<StaffReport> {
  const q = db();
  const [staff, days, history, quick] = await q.transaction([
    q`SELECT p.id, p.name, p.tries >= ${MAX_PIN_TRIES} AS locked,
        (SELECT count(*)::int FROM stamp_events e
         WHERE e.staff_id = p.id AND e.action = 'stamp' AND e.undone_at IS NULL
           AND (e.created_at AT TIME ZONE ${KARACHI})::date = (now() AT TIME ZONE ${KARACHI})::date) AS "stampsToday"
      FROM staff p WHERE p.workspace_id = ${shopId} AND p.active ORDER BY lower(p.name)`,
    q`SELECT to_char(e.created_at AT TIME ZONE ${KARACHI}, 'YYYY-MM-DD') AS day, p.name,
        count(*) FILTER (WHERE e.action = 'stamp' AND e.undone_at IS NULL)::int AS stamps,
        count(*) FILTER (WHERE e.action = 'reward' AND e.undone_at IS NULL)::int AS rewards,
        count(*) FILTER (WHERE e.undone_at IS NOT NULL)::int AS undone
      FROM stamp_events e JOIN staff p ON p.id = e.staff_id
      WHERE e.workspace_id = ${shopId} AND e.created_at > now() - interval '30 days'
      GROUP BY 1, p.id, p.name ORDER BY 1 DESC, 3 DESC, 2`,
    q`SELECT e.id, p.name AS staff, c.name AS customer, e.action, e.created_at AS at,
        e.undone_at IS NOT NULL AS undone
      FROM stamp_events e JOIN staff p ON p.id = e.staff_id JOIN customers c ON c.id = e.customer_id
      WHERE e.workspace_id = ${shopId} ORDER BY e.created_at DESC LIMIT 50`,
    // Three stamps for one customer from one person within ten minutes.
    q`SELECT DISTINCT p.name AS staff, c.name AS customer,
        to_char(t.created_at AT TIME ZONE ${KARACHI}, 'YYYY-MM-DD') AS day
      FROM (
        SELECT staff_id, customer_id, created_at,
          lag(created_at, 2) OVER (PARTITION BY staff_id, customer_id ORDER BY created_at) AS two_before
        FROM stamp_events
        WHERE workspace_id = ${shopId} AND action = 'stamp' AND undone_at IS NULL
          AND created_at > now() - interval '7 days'
      ) t JOIN staff p ON p.id = t.staff_id JOIN customers c ON c.id = t.customer_id
      WHERE t.created_at - t.two_before <= interval '10 minutes'
      ORDER BY day DESC LIMIT 10`,
  ]);
  return {
    staff: staff as StaffRow[],
    days: days as DayRow[],
    history: history.map((row) => ({ ...row, at: new Date(row.at).toISOString() })) as HistoryRow[],
    quick: quick as QuickStamps[],
  };
}

function isEasyPin(pin: string): boolean {
  return /^(\d)\1{3}$/.test(pin) || "0123456789".includes(pin) || "9876543210".includes(pin);
}

const EASY = "That PIN is too easy to guess. Choose another.";

export async function addStaff(shop: Shop, name: string, pin: string): Promise<string | undefined> {
  if (isEasyPin(pin)) return EASY;
  const rows = await db()`
    INSERT INTO staff (workspace_id, name, pin_hash)
    SELECT ${shop.id}, ${name}, ${await hashPassword(pin)}
    WHERE (SELECT count(*) FROM staff WHERE workspace_id = ${shop.id} AND active) < 50
    ON CONFLICT (workspace_id, lower(name)) WHERE active DO NOTHING
    RETURNING id`;
  return rows.length ? undefined : "Someone with that name is already on your list.";
}

/** Signs them out at once. Their past stamps stay in the history. */
export async function removeStaff(shop: Shop, id: string): Promise<boolean> {
  const [rows] = await db().transaction([
    db()`UPDATE staff SET active = false WHERE id = ${id} AND workspace_id = ${shop.id} AND active RETURNING id`,
    db()`DELETE FROM sessions WHERE staff_id = ${id} AND workspace_id = ${shop.id}`,
  ]);
  return rows.length === 1;
}

/** Sets a new PIN, which also unlocks them and signs them out. */
export async function setPin(shop: Shop, id: string, pin: string): Promise<string | undefined> {
  if (isEasyPin(pin)) return EASY;
  const [rows] = await db().transaction([
    db()`UPDATE staff SET pin_hash = ${await hashPassword(pin)}, tries = 0
      WHERE id = ${id} AND workspace_id = ${shop.id} AND active RETURNING id`,
    db()`DELETE FROM sessions WHERE staff_id = ${id} AND workspace_id = ${shop.id}`,
  ]);
  return rows.length ? undefined : "That person isn’t on your list.";
}

export async function unlockStaff(shop: Shop, id: string): Promise<boolean> {
  const rows = await db()`
    UPDATE staff SET tries = 0 WHERE id = ${id} AND workspace_id = ${shop.id} AND active RETURNING id`;
  return rows.length === 1;
}

/** Replaces the staff link. Every phone using the old one is signed out. */
export async function newStaffLink(shop: Shop, origin: string): Promise<string> {
  const key = randomCode(32);
  await db().transaction([
    db()`UPDATE workspaces SET staff_key_hash = ${hashKey(key)} WHERE id = ${shop.id}`,
    db()`DELETE FROM sessions WHERE workspace_id = ${shop.id} AND staff_id IS NOT NULL`,
  ]);
  return `${origin}/staff/${key}`;
}
