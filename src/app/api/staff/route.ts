import { NextResponse } from "next/server";
import { z } from "zod";
import { currentStaff, signInStaff, signOut } from "@/lib/access";
import { internationalNumber } from "@/lib/contact-link";
import { addStamp, countToday, findCustomer, giveReward, startMove, undoLatest } from "@/lib/loyalty";
import { siteOrigin } from "@/lib/origin";

const id = z.uuid();
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("signIn"), staffId: id, pin: z.string().regex(/^\d{4}$/) }),
  z.object({ action: z.literal("signOut") }),
  z.object({ action: z.literal("scan"), code: z.string().regex(/^[a-z0-9]{10}$/) }),
  z.object({ action: z.literal("phone"), phone: z.string().max(25) }),
  z.object({ action: z.literal("stamp"), customerId: id, requestId: id }),
  z.object({ action: z.literal("reward"), customerId: id, requestId: id }),
  z.object({ action: z.literal("undo"), customerId: id }),
  z.object({ action: z.literal("move"), customerId: id }),
]);

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("That didn’t work. Please try again.", 400);
  const input = parsed.data;

  try {
    if (input.action === "signIn") {
      const result = await signInStaff(input.staffId, input.pin);
      return result.ok ? NextResponse.json({ success: true }) : fail(result.error, 401);
    }
    if (input.action === "signOut") {
      await signOut("staff");
      return NextResponse.json({ success: true });
    }

    const session = await currentStaff();
    if (!session) return NextResponse.json({ error: "Enter your PIN again.", signedOut: true }, { status: 401 });

    if (input.action === "scan") {
      const card = await findCustomer(session, { scan: input.code });
      return card ? NextResponse.json({ card }) : fail("That code is old or from another shop. Scan it again.", 404);
    }
    if (input.action === "phone") {
      const phone = internationalNumber(input.phone);
      const card = phone && (await findCustomer(session, { phone }));
      return card ? NextResponse.json({ card }) : fail("No card has that number.", 404);
    }
    if (input.action === "move") {
      const qr = await startMove(session, input.customerId, await siteOrigin());
      return qr ? NextResponse.json({ qr }) : fail("Card not found.", 404);
    }

    const problem =
      input.action === "stamp"
        ? await addStamp(session, input.customerId, input.requestId)
        : input.action === "reward"
          ? await giveReward(session, input.customerId, input.requestId)
          : await undoLatest(session, input.customerId);
    const [card, today] = await Promise.all([
      findCustomer(session, { id: input.customerId }),
      countToday(session),
    ]);
    if (!card) return fail("Card not found.", 404);
    return NextResponse.json({ card, today, error: problem }, { status: problem ? 409 : 200 });
  } catch (error) {
    console.error("Staff action failed:", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
