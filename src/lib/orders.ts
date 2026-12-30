// Shared by the order form, the server and the orders page.

export const KITS = {
  cards: { name: "Two pocket cards", pieces: "pocket cards", price: 2999, monthly: false },
  stands: { name: "Two counter stands", pieces: "counter stands", price: 6999, monthly: false },
  plan: { name: "Monthly plan", pieces: "", price: 4999, monthly: true },
} as const;

export type Kit = keyof typeof KITS;
export const KIT_IDS = Object.keys(KITS) as Kit[];
export const MAX_QUANTITY = 20;

export const STATUSES = ["new", "confirmed", "sent", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof STATUSES)[number];

/** Where an order can go next. Checked by the server too. */
export const NEXT: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["sent", "new", "cancelled"],
  sent: ["delivered", "confirmed"],
  delivered: ["sent"],
  cancelled: ["new"],
};

export interface Order {
  id: string;
  code: string;
  kit: Kit;
  quantity: number;
  total: number;
  name: string;
  business: string;
  phone: string;
  email: string | null;
  city: string;
  address: string;
  mapsLink: string | null;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export function rupees(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-US")}`;
}

/** What to pack. Each kit holds two pieces. */
export function describeOrder(kit: Kit, quantity: number): string {
  const { name, pieces, monthly } = KITS[kit];
  return monthly || quantity === 1 ? name : `${quantity} kits, ${quantity * 2} ${pieces} in all`;
}

/** The monthly plan is one per shop, whatever quantity was picked before. */
export function orderTotal(kit: Kit, quantity: number): number {
  return KITS[kit].price * (KITS[kit].monthly ? 1 : quantity);
}
