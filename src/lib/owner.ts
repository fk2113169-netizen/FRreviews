import "server-only";
import { createHash } from "crypto";
import { sql } from "@/lib/db";

export interface OwnerMessage {
  id: string;
  customerName: string;
  customerContact: string;
  rating: number;
  message: string;
  done: boolean;
  createdAt: string;
}

const KEY = /^[a-z0-9]{32}$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Finds the shop for a secret link. Only the hash of the secret is stored. */
export async function findShopByKey(key: string): Promise<{ id: string; name: string } | undefined> {
  if (!sql || !KEY.test(key)) return undefined;
  const hash = createHash("sha256").update(key).digest("hex");
  const [shop] = await sql`SELECT id, name FROM workspaces WHERE owner_key_hash = ${hash}`;
  return shop as { id: string; name: string } | undefined;
}

/** Every new message, then the latest finished ones. */
export async function listMessages(shopId: string): Promise<OwnerMessage[]> {
  if (!sql) throw new Error("DATABASE_URL is not set");
  const rows = await sql`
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
  if (!sql) throw new Error("DATABASE_URL is not set");
  if (!UUID.test(id)) return false;
  const rows = await sql`
    UPDATE private_feedback SET resolution_status = ${done ? "RESOLVED" : "OPEN"}
    WHERE id = ${id} AND workspace_id = ${shopId}
    RETURNING id`;
  return rows.length === 1;
}
