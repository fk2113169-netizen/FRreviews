import { moveCard } from "@/lib/loyalty";
import { goTo } from "@/lib/origin";

export async function GET(_req: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const stand = await moveCard(code);
  return goTo(stand ? `/card/${stand}` : "/scan/expired");
}
