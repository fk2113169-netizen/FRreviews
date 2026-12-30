"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Keypad } from "@/components/loyalty/Keypad";

export function StaffSignIn({ shop, people }: { shop: string; people: { id: string; name: string }[] }) {
  const router = useRouter();
  const [who, setWho] = useState(people.length === 1 ? people[0].id : "");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function change(next: string) {
    setPin(next);
    if (next.length < 4) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signIn", staffId: who, pin: next }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      setError((await res.json()).error ?? "Please try again.");
    } catch {
      setError("Couldn’t connect. Check the internet.");
    }
    setPin("");
    setBusy(false);
  }

  return (
    <>
      <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">Who’s serving?</h1>
      <p className="mb-4 text-ink-soft">{shop}</p>
      {people.length === 0 ? (
        <p className="rounded-[22px] bg-mist p-6 text-lg">
          No staff have been added yet. The owner can add you from their page.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            {people.map((person) => (
              <button
                key={person.id}
                type="button"
                disabled={busy}
                aria-pressed={who === person.id}
                onClick={() => {
                  setWho(person.id);
                  setPin("");
                  setError("");
                }}
                className="min-h-13 cursor-pointer rounded-xl border-2 border-line px-2 text-lg font-bold wrap-anywhere hover:bg-mist focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
              >
                {person.name}
              </button>
            ))}
          </div>
          <Keypad
            pin={pin}
            onChange={change}
            disabled={busy || !who}
            isError={Boolean(error)}
            message={error || (busy ? "Checking…" : who ? "Enter your PIN" : "Tap your name first")}
          />
        </>
      )}
    </>
  );
}
