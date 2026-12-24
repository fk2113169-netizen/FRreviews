import type { Metadata } from "next";
import { isPasswordSet, isSignedIn } from "@/lib/replies-auth";
import { ReplyDesk } from "@/components/replies/ReplyDesk";
import { SignIn } from "@/components/replies/SignIn";

export const metadata: Metadata = {
  title: "Review replies | FRreviews",
  robots: { index: false, follow: false },
};

export default async function RepliesPage() {
  if (await isSignedIn()) return <ReplyDesk />;
  return <SignIn ready={isPasswordSet()} />;
}
