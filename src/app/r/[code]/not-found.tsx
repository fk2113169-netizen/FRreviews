import { Logo } from "@/components/Logo";
import { whatsAppUrl } from "@/lib/whatsapp-order";

export default function StandNotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-between gap-10 px-6 py-8 text-[17px]">
      <p>
        <Logo />
      </p>
      <div>
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">
          This stand isn’t set up yet
        </h1>
        <p className="mt-4 text-lg text-ink-soft">
          Please let the staff know. You can still find the business on Google Maps and review it
          there.
        </p>
      </div>
      <p className="text-ink-soft">
        Is this your stand?{" "}
        <a
          href={whatsAppUrl("Hi FRreviews, my stand says it isn’t set up yet.")}
          className="font-bold text-brand underline underline-offset-4"
        >
          Message us on WhatsApp
        </a>
      </p>
    </main>
  );
}
