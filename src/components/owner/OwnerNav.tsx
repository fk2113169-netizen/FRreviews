"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { callOwner } from "./call";

export function OwnerNav({ shop, loyalty }: { shop: string; loyalty: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const pages = [
    { href: "/owner", label: "Customers" },
    { href: "/owner/staff", label: "Staff" },
    { href: "/owner/messages", label: "Messages" },
  ];

  return (
    <header className="mb-6">
      <div className="flex items-center justify-between gap-4">
        <Logo size="small" />
        <button
          type="button"
          onClick={async () => {
            await callOwner({ action: "signOut" });
            router.refresh();
          }}
          className="min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
        >
          Sign out
        </button>
      </div>
      <p className="mb-3 mt-1 text-ink-soft wrap-anywhere">{shop}</p>
      {loyalty && (
        <nav aria-label="Owner pages" className="grid grid-cols-3 rounded-xl bg-mist p-1">
          {pages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              prefetch={false}
              aria-current={path === page.href ? "page" : undefined}
              className="flex min-h-11 items-center justify-center rounded-[9px] font-bold focus-visible:outline-3 focus-visible:outline-ink aria-[current=page]:bg-brand aria-[current=page]:text-white"
            >
              {page.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
