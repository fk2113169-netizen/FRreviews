import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MessageList } from "@/components/owner/MessageList";
import { Logo } from "@/components/Logo";
import { findShopByKey, listMessages } from "@/lib/owner";

// Says nothing about the shop, because chat apps show this when a link is sent.
export const metadata: Metadata = {
  title: "Private messages | FRreviews",
  description: "Messages from customers to a shop owner.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function OwnerMessagesPage(props: { params: Promise<{ key: string }> }) {
  await connection();
  const { key } = await props.params;
  const shop = await findShopByKey(key);
  if (!shop) notFound();

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[560px] px-5 pb-12 pt-5 text-[17px] leading-normal">
      <p className="mb-6">
        <Logo size="small" />
      </p>
      <MessageList ownerKey={key} shopName={shop.name} messages={await listMessages(shop.id)} />
    </main>
  );
}
