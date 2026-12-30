import { NextResponse } from "next/server";
import { z } from "zod";
import { internationalNumber } from "@/lib/contact-link";
import { findCardShop, getCard, joinShop } from "@/lib/loyalty";
import { siteOrigin } from "@/lib/origin";
import { getClientIp } from "@/lib/security/rate-limiter";
import { withinLimit } from "@/lib/security/shared-limit";

const code = z.string().min(1).max(50);
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("state"), code }),
  z.object({
    action: z.literal("join"),
    code,
    name: z.string().trim().min(2, "Enter your name.").max(40, "That name is too long."),
    phone: z.string().trim().max(25),
  }),
]);

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const input = parsed.data;

  try {
    const shop = await findCardShop(input.code);
    if (!shop) return NextResponse.json({ error: "Card not found." }, { status: 404 });

    if (input.action === "join") {
      const phone = internationalNumber(input.phone);
      if (!phone) {
        return NextResponse.json({ error: "Enter your mobile number, such as 0300 1234567." }, { status: 400 });
      }
      if (!(await withinLimit(`join:${shop.id}:${getClientIp(req)}`, 20, 10))) {
        return NextResponse.json({ error: "Too many new cards at once. Try again in a few minutes." }, { status: 429 });
      }
      if (!(await joinShop(shop, input.name, phone))) {
        return NextResponse.json(
          { error: "This number already has a card. Ask staff to open it on this phone." },
          { status: 409 }
        );
      }
      return NextResponse.json({ success: true });
    }

    const card = await getCard(shop, await siteOrigin());
    if (!card) return NextResponse.json({ error: "Card not found." }, { status: 404 });
    return NextResponse.json(card);
  } catch (error) {
    console.error("Stamp card failed:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
