import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PrivateNotice } from "@/components/PrivateNotice";
import { sql } from "@/lib/db";
import { currentStaff } from "@/lib/access";

export const metadata: Metadata = { title: "Stamp card code | FRreviews", robots: { index: false, follow: false } };

/** Where a card's code leads when it is scanned with an ordinary camera. */
export default async function ScanPage(props: { params: Promise<{ code: string }> }) {
  const { code } = await props.params;
  if (code === "expired") {
    return <PrivateNotice title="This code has expired" text="Ask staff to show you a new one." />;
  }
  if (sql && (await currentStaff())) redirect(`/staff?card=${encodeURIComponent(code)}`);
  return (
    <PrivateNotice
      title="This code is for staff"
      text="Staff: sign in with your PIN, then scan the customer’s card."
    />
  );
}
