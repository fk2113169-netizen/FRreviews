import { sanitizeText } from "@/lib/security/sanitizer";

export type Kit = "cards" | "stands" | "plan";
export type Billing = "monthly" | "yearly";

export interface OrderDetails {
  kit: Kit;
  billing: Billing;
  business: string;
  city: string;
  mapsLink: string;
}

export type OrderErrors = Partial<Record<"business" | "city" | "mapsLink", string>>;

const DEFAULT_NUMBER = "923337393471";

/** WhatsApp number in 923XXXXXXXXX form, even when the env variable is missing. */
export function whatsAppNumber(raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER): string {
  const digits = (raw ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (!digits) return DEFAULT_NUMBER;
  if (digits.startsWith("0")) return "92" + digits.slice(1);
  return digits.startsWith("92") ? digits : "92" + digits;
}

function oneLine(value: string): string {
  return sanitizeText(value).replace(/\s+/g, " ");
}

function kitText(kit: Kit, billing: Billing): string {
  if (kit === "cards") return "the two pocket cards (Rs. 2,999)";
  if (kit === "stands") return "the two counter stands (Rs. 6,999)";
  return billing === "yearly"
    ? "the managed plan, billed yearly (Rs. 3,999 a month)"
    : "the managed plan (Rs. 4,999 a month)";
}

export function checkOrder(order: OrderDetails): OrderErrors {
  const errors: OrderErrors = {};
  if (oneLine(order.business).length < 2) errors.business = "Enter your business name";
  if (oneLine(order.city).length < 2) errors.city = "Enter your city and area";
  if (order.kit === "plan" && oneLine(order.mapsLink).length < 5) {
    errors.mapsLink = "Paste your Google Maps link so we can set up the plan";
  }
  return errors;
}

export function orderMessage(order: OrderDetails): string {
  const business = oneLine(order.business) || "my business";
  const city = oneLine(order.city);
  const link = order.kit === "plan" ? oneLine(order.mapsLink) : "";
  return (
    `Hi FRreviews, I’d like to order ${kitText(order.kit, order.billing)} for ${business}` +
    `${city ? ` in ${city}` : ""}.${link ? ` Google Maps: ${link}` : ""}`
  );
}

export function whatsAppUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${whatsAppNumber()}&text=${encodeURIComponent(message)}`;
}
