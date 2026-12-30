import type { Metadata } from "next";
import { connection } from "next/server";
import { Logo } from "@/components/Logo";
import { PrivateNotice } from "@/components/PrivateNotice";
import { StaffDesk } from "@/components/staff/StaffDesk";
import { StaffSignIn } from "@/components/staff/StaffSignIn";
import { currentStaff, deviceShop } from "@/lib/access";
import { countToday, listStaffNames } from "@/lib/loyalty";

export const metadata: Metadata = {
  title: "Staff | FRreviews",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function StaffPage(props: { searchParams: Promise<{ card?: string }> }) {
  await connection();
  const shop = await deviceShop("staff");
  if (!shop) {
    return (
      <PrivateNotice
        title="This page is for shop staff"
        text="Open the staff link your shop owner sent you. If it stopped working, ask them for a new one."
      />
    );
  }
  const session = await currentStaff();
  const { card } = await props.searchParams;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[480px] px-5 pb-10 pt-5 text-[17px] leading-normal">
      <p className="mb-5">
        <Logo size="small" />
      </p>
      {session ? (
        <StaffDesk
          name={session.staff.name}
          shop={shop.name}
          startToday={await countToday(session)}
          startCode={typeof card === "string" ? card : undefined}
        />
      ) : (
        <StaffSignIn shop={shop.name} people={await listStaffNames(shop.id)} />
      )}
    </main>
  );
}
