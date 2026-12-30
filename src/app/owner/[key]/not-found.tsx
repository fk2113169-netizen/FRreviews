import { Logo } from "@/components/Logo";
import { whatsAppUrl } from "@/lib/whatsapp-order";

export default function OwnerLinkNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col gap-10 px-6 py-8 text-[17px]">
      <p>
        <Logo />
      </p>
      <div className="my-auto">
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">
          This link doesn’t work
        </h1>
        <p className="mb-8 mt-4 text-lg text-ink-soft">
          It may be incomplete, or replaced by a newer one. We can send you a new link.
        </p>
        <a
          href={whatsAppUrl("Hi FRreviews, I need a new link to my shop’s private messages.")}
          className="block w-full rounded-xl bg-brand px-5 py-4 text-center text-lg font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
        >
          Ask for a new link
        </a>
      </div>
    </main>
  );
}
