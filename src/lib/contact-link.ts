import { whatsAppUrl } from "@/lib/whatsapp-order";

/** Digits with a country code, or undefined when it isn't clearly a phone number. */
export function internationalNumber(contact: string): string | undefined {
  const text = contact.trim();
  if (!/^[+\d][\d\s().-]*$/.test(text)) return undefined;
  const digits = text.replace(/\D/g, "");
  if (/^0?3\d{9}$/.test(digits)) return "92" + digits.replace(/^0/, "");
  if (/^923\d{9}$/.test(digits)) return digits;
  const written = text.startsWith("+") ? digits : digits.startsWith("00") ? digits.slice(2) : "";
  return /^[1-9]\d{8,14}$/.test(written) ? written : undefined;
}

/** How the owner can reply. Undefined when the customer's contact can't be opened. */
export function replyLink(contact: string, text: string): { label: string; href: string } | undefined {
  const number = internationalNumber(contact);
  if (number) return { label: "Reply on WhatsApp", href: whatsAppUrl(text, number) };
  const email = contact.trim();
  if (/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email)) {
    return { label: "Reply by email", href: `mailto:${email}?body=${encodeURIComponent(text)}` };
  }
  return undefined;
}
