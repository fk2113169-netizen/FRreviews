const DEFAULT_NUMBER = "923337393471";

/** WhatsApp number in 923XXXXXXXXX form, even when the env variable is missing. */
export function whatsAppNumber(raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER): string {
  const digits = (raw ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (!digits) return DEFAULT_NUMBER;
  if (digits.startsWith("0")) return "92" + digits.slice(1);
  return digits.startsWith("92") ? digits : "92" + digits;
}

export function whatsAppUrl(message: string, number = whatsAppNumber()): string {
  return `https://api.whatsapp.com/send?phone=${number}&text=${encodeURIComponent(message)}`;
}
