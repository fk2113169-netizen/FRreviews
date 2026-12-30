import { openLink } from "@/lib/access";
import { goTo } from "@/lib/origin";

/** Remembers the secret link on this device, then moves on so it leaves the address bar. */
export async function GET(_req: Request, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params;
  const ok = await openLink("staff", key);
  return goTo(ok ? "/staff" : "/staff?link=wrong");
}
