import { NextResponse } from "next/server";
import { z } from "zod";
import { currentOwner, signInOwner, signOut } from "@/lib/access";
import { siteOrigin } from "@/lib/origin";
import { addStaff, newStaffLink, removeStaff, setMessageDone, setPin, unlockStaff } from "@/lib/owner";

const id = z.uuid();
const pin = z.string().regex(/^\d{4}$/, "A PIN is 4 numbers.");
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("signIn"), password: z.string().min(1).max(100) }),
  z.object({ action: z.literal("signOut") }),
  z.object({ action: z.literal("message"), id, done: z.boolean() }),
  z.object({
    action: z.literal("addStaff"),
    name: z.string().trim().min(2, "Enter their name.").max(30, "That name is too long."),
    pin,
  }),
  z.object({ action: z.literal("removeStaff"), id }),
  z.object({ action: z.literal("setPin"), id, pin }),
  z.object({ action: z.literal("unlock"), id }),
  z.object({ action: z.literal("staffLink") }),
]);

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const done = () => NextResponse.json({ success: true });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 400);
  const input = parsed.data;

  try {
    if (input.action === "signIn") {
      const result = await signInOwner(input.password);
      return result.ok ? done() : fail(result.error, 401);
    }
    if (input.action === "signOut") {
      await signOut("owner");
      return done();
    }

    const shop = await currentOwner();
    if (!shop) return fail("Sign in again to continue.", 401);
    if (input.action === "message") {
      return (await setMessageDone(shop.id, input.id, input.done)) ? done() : fail("Message not found.", 404);
    }
    if (!shop.loyalty_on) return fail("Stamp cards aren’t on for this shop.", 403);

    switch (input.action) {
      case "addStaff": {
        const problem = await addStaff(shop, input.name, input.pin);
        return problem ? fail(problem, 409) : done();
      }
      case "setPin": {
        const problem = await setPin(shop, input.id, input.pin);
        return problem ? fail(problem, 409) : done();
      }
      case "removeStaff":
        return (await removeStaff(shop, input.id)) ? done() : fail("That person isn’t on your list.", 404);
      case "unlock":
        return (await unlockStaff(shop, input.id)) ? done() : fail("That person isn’t on your list.", 404);
      case "staffLink":
        return NextResponse.json({ link: await newStaffLink(shop, await siteOrigin()) });
    }
  } catch (error) {
    console.error("Owner action failed:", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
