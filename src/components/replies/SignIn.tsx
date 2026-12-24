"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { errorText, field, primary } from "./styles";

export function SignIn({ ready }: { ready: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/replies/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      setError(res.status === 429 ? "Too many tries. Wait a minute." : "That password isn’t right.");
    } catch {
      setError("Couldn’t reach the site. Check your connection.");
    }
    setBusy(false);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[460px] flex-col justify-center gap-6 px-6 text-[17px]">
      <p>
        <Logo />
      </p>
      <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">Review replies</h1>
      {ready ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="replies-password" className="font-bold">
              Password
            </label>
            <input
              id="replies-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={field}
            />
          </div>
          {error && (
            <p role="alert" className={errorText}>
              {error}
            </p>
          )}
          <button type="submit" disabled={busy || !password} className={primary}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      ) : (
        <p>
          This page is locked. Set <code className="font-bold">REPLIES_PASSWORD</code> to at least 12
          characters in the site’s settings, then restart the site.
        </p>
      )}
    </main>
  );
}
