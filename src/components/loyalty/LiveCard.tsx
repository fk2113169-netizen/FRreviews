"use client";

import { useCallback, useEffect, useState } from "react";
import type { CardState } from "@/lib/loyalty";
import { QrImage } from "./QrImage";
import { StampCard } from "./StampCard";

const EVERY = 5_000;
// Stops after a while, so a forgotten page doesn't keep the database awake.
const STOP_AFTER = 5 * 60_000;

export function LiveCard({ code, shop, first }: { code: string; shop: string; first: CardState }) {
  const [card, setCard] = useState(first);
  const [paused, setPaused] = useState(false);
  const [offline, setOffline] = useState(false);

  const update = useCallback(async () => {
    try {
      const res = await fetch("/api/card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "state", code }),
      });
      if (res.status === 404) return window.location.reload();
      if (!res.ok) throw new Error();
      setCard(await res.json());
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, [code]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") update();
    }, EVERY);
    const stop = setTimeout(() => setPaused(true), STOP_AFTER);
    const onReturn = () => {
      if (document.visibilityState === "visible") update();
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      clearInterval(timer);
      clearTimeout(stop);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [paused, update]);

  return (
    <>
      <StampCard shop={shop} customer={card.name} stamps={card.stamps} needed={card.needed} reward={card.reward}>
        {paused ? (
          <button
            type="button"
            onClick={() => {
              update();
              setPaused(false);
            }}
            className="aspect-square w-full cursor-pointer rounded-lg bg-brand p-1 font-bold leading-tight text-white focus-visible:outline-3 focus-visible:outline-ink"
          >
            Tap to show code
          </button>
        ) : (
          <QrImage qr={card.qr} label="Code for staff to scan" />
        )}
      </StampCard>
      <p aria-live="polite" className="mt-4 text-ink-soft">
        {offline
          ? "You’re offline, so this card may be out of date."
          : "Tap the stand again any time to open this card."}
      </p>
    </>
  );
}
