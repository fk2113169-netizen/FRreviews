import type { Metadata } from "next";

// Says nothing about the shop, because chat apps show this when a link is sent.
export const metadata: Metadata = {
  title: "Shop owner | FRreviews",
  description: "Private page for a shop owner.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
