import { NextResponse } from "next/server";
import { z } from "zod";
import { internationalNumber } from "@/lib/contact-link";
import { createOrder } from "@/lib/order-store";
import { KIT_IDS, MAX_QUANTITY } from "@/lib/orders";
import { getClientIp } from "@/lib/security/rate-limiter";
import { withinLimit } from "@/lib/security/shared-limit";

const line = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, "That’s too long.").transform((v) => v.replace(/\s+/g, " "));

const schema = z
  .object({
    requestId: z.uuid(),
    kit: z.enum(KIT_IDS),
    quantity: z.number().int().min(1).max(MAX_QUANTITY),
    name: line(2, 60, "Enter your name"),
    business: line(2, 80, "Enter your business name"),
    phone: z.string().trim().max(25).transform((value, ctx) => {
      const number = internationalNumber(value);
      if (number) return number;
      ctx.addIssue({ code: "custom", message: "Enter a mobile number, such as 0300 1234567" });
      return z.NEVER;
    }),
    email: z.union([z.literal(""), z.email("Check your email address").max(100, "That’s too long.")]),
    city: line(2, 60, "Enter your city"),
    address: line(8, 250, "Enter the full delivery address"),
    mapsLink: z.string().trim().max(300, "That’s too long."),
    // Hidden from people. Only automatic form fillers complete it.
    website: z.string().max(200),
  })
  .superRefine((order, ctx) => {
    if (order.kit === "plan" && order.mapsLink.length < 5) {
      ctx.addIssue({ code: "custom", path: ["mapsLink"], message: "Paste your Google Maps link so we can set up the plan" });
    }
  });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return NextResponse.json({ error: "Please check the marked boxes.", fields }, { status: 400 });
  }
  const { website, ...order } = parsed.data;
  if (website) return NextResponse.json({ error: "Your order wasn’t sent. Please try again." }, { status: 400 });

  try {
    const allowed =
      (await withinLimit(`order:${getClientIp(req)}`, 8, 60)) && (await withinLimit("order:all", 200, 60 * 24));
    if (!allowed) {
      return NextResponse.json({ error: "Too many orders right now. Please try again later." }, { status: 429 });
    }
    return NextResponse.json({ code: await createOrder(order) });
  } catch (error) {
    console.error("Order not saved:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Your order wasn’t sent. Please try again." }, { status: 500 });
  }
}
