import { Logo } from "@/components/Logo";

/** Shown to anyone who reaches a private page without the right link. */
export function PrivateNotice({ title, text }: { title: string; text: string }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col gap-10 px-6 py-8 text-[17px]">
      <p>
        <Logo />
      </p>
      <div className="my-auto">
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">{title}</h1>
        <p className="mt-4 text-lg text-ink-soft">{text}</p>
      </div>
    </main>
  );
}
