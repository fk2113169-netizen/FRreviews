import { Logo } from "@/components/Logo";
import { whatsAppUrl } from "@/lib/whatsapp-order";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-12 gap-y-6 px-6 py-11">
        <div>
          <Logo onDark />
          <p className="mt-2 text-line">Islamabad, Pakistan</p>
        </div>
        <a
          href={whatsAppUrl("Hi FRreviews, I have a question.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block py-2.5 underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-sun"
        >
          WhatsApp 0333 7393471
        </a>
        <p className="text-line">© 2026 FRreviews</p>
      </div>
    </footer>
  );
}
