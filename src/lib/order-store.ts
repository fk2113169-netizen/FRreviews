import "server-only";
import { db } from "@/lib/access";
import { KITS, NEXT, orderTotal, STATUSES, type Kit, type Order, type OrderStatus } from "@/lib/orders";
import { randomCode } from "@/lib/secrets";

interface NewOrder {
  requestId: string;
  kit: Kit;
  quantity: number;
  name: string;
  business: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  mapsLink?: string;
}

/** Saves an order at today's price and returns its code. A repeat returns the first code. */
export async function createOrder(input: NewOrder): Promise<string> {
  const quantity = KITS[input.kit].monthly ? 1 : input.quantity;
  const [row] = await db()`
    INSERT INTO orders (code, request_id, kit, quantity, total, name, business, phone, email, city, address, maps_link)
    VALUES (${`FR-${randomCode(6).toUpperCase()}`}, ${input.requestId}, ${input.kit}, ${quantity},
      ${orderTotal(input.kit, quantity)}, ${input.name}, ${input.business}, ${input.phone}, ${input.email || null},
      ${input.city}, ${input.address}, ${input.mapsLink || null})
    ON CONFLICT (request_id) DO UPDATE SET request_id = EXCLUDED.request_id
    RETURNING code`;
  return row.code;
}

export async function listOrders(status: OrderStatus): Promise<Order[]> {
  const rows = await db()`
    SELECT id, code, kit, quantity, total, name, business, phone, email, city, address,
      maps_link AS "mapsLink", status, created_at AS "createdAt", updated_at AS "updatedAt"
    FROM orders WHERE status = ${status}
    ORDER BY CASE WHEN status IN ('new', 'confirmed', 'sent') THEN created_at END ASC, updated_at DESC
    LIMIT 200`;
  return rows.map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
  })) as Order[];
}

export async function countOrders(): Promise<Record<OrderStatus, number>> {
  const rows = await db()`SELECT status, count(*)::int AS n FROM orders GROUP BY status`;
  const found = new Map(rows.map((row) => [row.status, row.n]));
  return Object.fromEntries(STATUSES.map((s) => [s, found.get(s) ?? 0])) as Record<OrderStatus, number>;
}

/** Moves an order one step. Returns false if it already moved, such as in another tab. */
export async function moveOrder(id: string, from: OrderStatus, to: OrderStatus): Promise<boolean> {
  if (!NEXT[from].includes(to)) return false;
  const rows = await db()`
    UPDATE orders SET status = ${to}, updated_at = now()
    WHERE id = ${id} AND status = ${from} RETURNING id`;
  return rows.length === 1;
}
