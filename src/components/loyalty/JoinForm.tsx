"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const field =
  "min-h-13 w-full rounded-xl border-2 border-ink bg-white px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

interface JoinFormProps {
  code: string;
  shop: string;
  reward: string;
  needed: number;
}

export function JoinForm({ code, shop, reward, needed }: JoinFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", code, name, phone }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      setError((await res.json()).error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Couldn’t connect. Check your internet and try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4.5">
      <div className="rounded-[22px] bg-brand p-6 text-white">
        <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em] wrap-anywhere">{shop}</h1>
        <p className="mt-3 text-xl font-bold leading-snug">
          {reward} after {needed} stamps
        </p>
        <p className="text-[#e4ecff]">Get a stamp each time you buy.</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="card-name" className="font-bold">Your name</label>
        <input id="card-name" autoComplete="given-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="card-phone" className="font-bold">Mobile number</label>
        <input id="card-phone" type="tel" autoComplete="tel" maxLength={25} value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
      </div>
      {error && <p role="alert" className="font-semibold text-[#8f1010]">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="min-h-14 cursor-pointer rounded-xl bg-brand px-5 text-lg font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60"
      >
        {busy ? "Starting your card…" : "Start my card"}
      </button>
      <p className="text-[15px] text-ink-soft">
        {shop} will see your name, number and visits, and may message you about your card.
      </p>
    </form>
  );
}
