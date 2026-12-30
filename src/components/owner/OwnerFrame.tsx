import type { ReactNode } from "react";
import { connection } from "next/server";
import { Logo } from "@/components/Logo";
import { PrivateNotice } from "@/components/PrivateNotice";
import { currentOwner, deviceShop, type Shop } from "@/lib/access";
import { OwnerNav } from "./OwnerNav";
import { OwnerSignIn } from "./OwnerSignIn";

const frame = "mx-auto min-h-dvh w-full max-w-[560px] px-5 pb-12 pt-5 text-[17px] leading-normal";

/** Every owner page goes through here, so none can be shown without signing in. */
export async function ownerPage(render: (shop: Shop) => Promise<ReactNode>) {
  await connection();
  const device = await deviceShop("owner");
  if (!device) {
    return (
      <PrivateNotice
        title="This page is for shop owners"
        text="Open the private link FRreviews gave you. If it stopped working, ask us for a new one."
      />
    );
  }
  const shop = await currentOwner();
  if (!shop) {
    return (
      <main className={frame}>
        <p className="mb-6">
          <Logo size="small" />
        </p>
        <OwnerSignIn shop={device.name} />
      </main>
    );
  }
  return (
    <main className={frame}>
      <OwnerNav shop={shop.name} loyalty={shop.loyalty_on} />
      {await render(shop)}
    </main>
  );
}
