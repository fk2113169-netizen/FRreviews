"use client";

import { Logo } from "@/components/Logo";

export default function LoadError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col gap-10 px-6 py-8 text-[17px]">
      <p>
        <Logo />
      </p>
      <div className="my-auto">
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">
          This page didn’t load
        </h1>
        <p className="mb-8 mt-4 text-lg text-ink-soft">
          Something went wrong on our side. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="w-full cursor-pointer rounded-xl bg-brand px-5 py-4 text-lg font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
