"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { callAdmin } from "./call";

export function AdminSignIn() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const problem = await callAdmin({ action: "signIn", password });
    if (!problem) return router.refresh();
    setError(problem);
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">Orders</h1>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-password" className="font-bold">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="min-h-13 w-full rounded-xl border-2 border-ink px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand" />
      </div>
      {error && <p role="alert" className="font-semibold text-[#8f1010]">{error}</p>}
      <button type="submit" disabled={busy || !password} className="min-h-14 cursor-pointer rounded-xl bg-brand px-5 text-lg font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
