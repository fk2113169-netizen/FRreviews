import type { Metadata } from "next";
import { DemoBar } from "@/components/demo/DemoBar";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Loyalty card demo | FRreviews",
  description: "A sample stamp card for a made-up cafe.",
  robots: { index: false, follow: false },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col text-[17px] leading-normal">
      <header className="mx-auto flex w-full max-w-[480px] items-center justify-between px-5 pt-5">
        <Logo size="small" />
        <span className="text-[15px] text-ink-soft">Demo</span>
      </header>
      <main className="mx-auto w-full max-w-[480px] flex-1 px-5 pb-8 pt-5">{children}</main>
      <DemoBar />
    </div>
  );
}
