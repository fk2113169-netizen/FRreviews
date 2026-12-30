"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { callOwner } from "./call";

export function OwnerSignIn({ shop }: { shop: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const answer = await callOwner({ action: "signIn", password });
    if (!answer.error) return router.refresh();
    setError(answer.error);
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em] wrap-anywhere">{shop}</h1>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="owner-password" className="font-bold">Owner password</label>
        <input id="owner-password" type="password" autoComplete="current-password" autoCapitalize="none" value={password} onChange={(e) => setPassword(e.target.value)} className="min-h-13 w-full rounded-xl border-2 border-ink px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand" />
      </div>
      {error && <p role="alert" className="font-semibold text-[#8f1010]">{error}</p>}
      <button type="submit" disabled={busy || !password} className="min-h-14 cursor-pointer rounded-xl bg-brand px-5 text-lg font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
