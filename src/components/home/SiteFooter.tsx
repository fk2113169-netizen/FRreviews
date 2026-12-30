import { Logo } from "@/components/Logo";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-12 gap-y-6 px-6 py-11">
        <div>
          <Logo onDark />
          <p className="mt-2 text-line">Islamabad, Pakistan</p>
        </div>
        <p className="text-line">© 2026 FRreviews</p>
      </div>
    </footer>
  );
}
