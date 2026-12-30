import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Page not found | FRreviews" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col gap-10 px-6 py-8 text-[17px]">
      <p>
        <Logo />
      </p>
      <div className="my-auto">
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">We can’t find that page</h1>
        <p className="mt-4 text-lg text-ink-soft">The link may be wrong, or the page may have moved.</p>
        <p className="mt-6">
          <Link href="/" className="font-bold text-brand underline underline-offset-4">
            Go to the homepage
          </Link>
        </p>
      </div>
    </main>
  );
}
