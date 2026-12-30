import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JoinForm } from "@/components/loyalty/JoinForm";
import { LiveCard } from "@/components/loyalty/LiveCard";
import { Logo } from "@/components/Logo";
import { sql } from "@/lib/db";
import { findCardShop, getCard } from "@/lib/loyalty";
import { siteOrigin } from "@/lib/origin";

export const metadata: Metadata = {
  title: "Stamp card | FRreviews",
  description: "Your stamp card for this shop.",
  robots: { index: false, follow: false },
  // Replaces the site-wide preview, which talks about reviews.
  openGraph: { title: "Stamp card", description: "Your stamp card for this shop.", images: [] },
  twitter: { card: "summary", title: "Stamp card", description: "Your stamp card for this shop.", images: [] },
};

export default async function CardPage(props: { params: Promise<{ code: string }> }) {
  const { code } = await props.params;
  const shop = sql && (await findCardShop(code));
  if (!shop) notFound();
  const card = await getCard(shop, await siteOrigin());

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 py-5 text-[17px] leading-normal">
      <div className="flex-1">
        {card ? (
          <LiveCard code={code} shop={shop.name} first={card} />
        ) : (
          <JoinForm code={code} shop={shop.name} reward={shop.reward} needed={shop.stamps_needed} />
        )}
      </div>
      <p className="mt-8 flex items-center gap-2 text-[15px] text-ink-soft">
        Stamp card by
        <span className="text-ink">
          <Logo size="small" />
        </span>
      </p>
    </main>
  );
}
