"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { resetDemo } from "./loyalty";

const PAGES = [
  { href: "/demo/loyalty", label: "Customer" },
  { href: "/demo/loyalty/staff", label: "Staff" },
  { href: "/demo/loyalty/owner", label: "Owner" },
];

export function DemoBar() {
  const path = usePathname();
  return (
    <div className="sticky bottom-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-[480px] px-5 pb-2 pt-3">
        <nav aria-label="Demo pages" className="grid grid-cols-3 rounded-xl bg-mist p-1">
          {PAGES.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              aria-current={path === page.href ? "page" : undefined}
              className="flex min-h-11 items-center justify-center rounded-[9px] font-bold focus-visible:outline-3 focus-visible:outline-ink aria-[current=page]:bg-brand aria-[current=page]:text-white"
            >
              {page.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-between text-[15px] text-ink-soft">
          <span>Demo with sample data</span>
          <button
            type="button"
            onClick={resetDemo}
            className="min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
          >
            Reset demo
          </button>
        </div>
      </div>
    </div>
  );
}
