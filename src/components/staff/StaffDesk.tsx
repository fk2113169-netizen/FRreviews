"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QrImage } from "@/components/loyalty/QrImage";
import { Stamps } from "@/components/loyalty/Stamps";
import type { StaffCard } from "@/lib/loyalty";
import type { Qr } from "@/lib/qr";
import { Scanner } from "./Scanner";

const big =
  "min-h-16 w-full cursor-pointer rounded-xl px-5 text-xl font-extrabold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:cursor-default disabled:opacity-60";
const link =
  "min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink disabled:opacity-60";

interface StaffDeskProps {
  name: string;
  shop: string;
  startToday: number;
  startCode?: string;
}

interface Answer {
  card?: StaffCard;
  today?: number;
  qr?: Qr;
  error?: string;
  signedOut?: boolean;
}

export function StaffDesk({ name, shop, startToday, startCode }: StaffDeskProps) {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const [phone, setPhone] = useState("");
  const [card, setCard] = useState<StaffCard | null>(null);
  const [moveQr, setMoveQr] = useState<Qr | null>(null);
  const [today, setToday] = useState(startToday);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Kept until the server answers, so trying again can't add a second stamp.
  const pending = useRef<string | null>(null);

  const send = useCallback(
    async (body: Record<string, string>): Promise<Answer | undefined> => {
      setBusy(true);
      setError("");
      setMessage("");
      try {
        const res = await fetch("/api/staff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const answer: Answer = await res.json();
        if (answer.signedOut) router.refresh();
        if (answer.card) setCard(answer.card);
        if (answer.today !== undefined) setToday(answer.today);
        if (answer.error) setError(answer.error);
        return answer;
      } catch {
        setError("Couldn’t connect. Check the internet and try again.");
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [router]
  );

  const onCode = useCallback(
    (code: string) => {
      setScanning(false);
      send({ action: "scan", code });
    },
    [send]
  );

  // Opened by scanning a card with the phone's own camera.
  const opened = useRef(false);
  useEffect(() => {
    if (!startCode || opened.current) return;
    opened.current = true;
    window.history.replaceState(null, "", "/staff");
    const timer = setTimeout(() => onCode(startCode), 0);
    return () => clearTimeout(timer);
  }, [startCode, onCode]);

  async function change(action: "stamp" | "reward", done: string) {
    if (!card) return;
    pending.current ??= crypto.randomUUID();
    const answer = await send({ action, customerId: card.id, requestId: pending.current });
    if (!answer) return;
    pending.current = null;
    if (!answer.error) setMessage(done);
  }

  function next() {
    setCard(null);
    setMoveQr(null);
    setPhone("");
    setMessage("");
    setError("");
    pending.current = null;
  }

  async function lock() {
    await send({ action: "signOut" });
    router.refresh();
  }

  const full = card !== null && card.stamps >= card.needed;

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4 rounded-xl bg-mist pl-4 pr-2">
        <p className="min-w-0 py-2 leading-snug">
          <strong className="wrap-anywhere">{name}</strong>
          <span className="block text-[15px] text-ink-soft">
            {today} {today === 1 ? "stamp" : "stamps"} given today
          </span>
        </p>
        <button type="button" onClick={lock} disabled={busy} className={`${link} px-2`}>Lock</button>
      </div>

      {card ? (
        <>
          <h1 className="mb-4 text-[32px] font-extrabold leading-tight tracking-[-0.02em] wrap-anywhere">
            {card.name}’s card
          </h1>
          <div className="rounded-[22px] bg-brand p-6 text-white">
            <Stamps count={card.stamps} total={card.needed} />
            <p className="mt-5 text-xl font-bold leading-snug">
              {full ? `Card full: give ${card.reward}` : `${card.stamps} of ${card.needed} stamps`}
            </p>
          </div>
          <div className="mt-5 flex flex-col gap-3">
            {full ? (
              <button type="button" disabled={busy} onClick={() => change("reward", "Reward given. New card started.")} className={`${big} bg-sun text-ink hover:bg-[#ffd966]`}>
                Reward given
              </button>
            ) : (
              <button type="button" disabled={busy} onClick={() => change("stamp", "Stamp added.")} className={`${big} bg-brand text-white hover:bg-brand-deep`}>
                Add a stamp
              </button>
            )}
            <p
              aria-live="polite"
              className={`min-h-6 ${error ? "font-semibold text-[#8f1010]" : message ? "font-semibold" : "text-ink-soft"}`}
            >
              {error || message || "One stamp for each purchase."}
            </p>
            <button type="button" onClick={next} disabled={busy} className="min-h-14 cursor-pointer rounded-xl border-2 border-ink text-lg font-bold hover:bg-mist focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand">
              Next customer
            </button>
            <div className="flex flex-wrap justify-between gap-x-6">
              {card.canUndo && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    const answer = await send({ action: "undo", customerId: card.id });
                    if (answer && !answer.error) setMessage("Undone.");
                  }}
                  className={link}
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={async () => setMoveQr((await send({ action: "move", customerId: card.id }))?.qr ?? null)}
                className={link}
              >
                Open on their new phone
              </button>
            </div>
          </div>
          {moveQr && (
            <div className="mt-4 flex items-center gap-5 rounded-[22px] bg-sky p-5">
              <div className="w-36 shrink-0 rounded-xl bg-white p-2.5">
                <QrImage qr={moveQr} label="Code that opens this card on a new phone" />
              </div>
              <p className="font-bold leading-snug">
                Ask the customer to scan this with their camera. It works once, for 10 minutes.
              </p>
            </div>
          )}
        </>
      ) : (
        <>
          <h1 className="mb-4 text-[32px] font-extrabold leading-tight tracking-[-0.02em] wrap-anywhere">{shop}</h1>
          {scanning ? (
            <>
              <Scanner onCode={onCode} />
              <button type="button" onClick={() => setScanning(false)} className={`${link} mt-2`}>Stop camera</button>
            </>
          ) : (
            <button type="button" disabled={busy} onClick={() => { setError(""); setScanning(true); }} className={`${big} min-h-28 bg-brand text-white hover:bg-brand-deep`}>
              {busy ? "Opening card…" : "Scan a card"}
            </button>
          )}
          <p aria-live="polite" className="mt-3 min-h-6 font-semibold text-[#8f1010]">{error}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send({ action: "phone", phone });
            }}
            className="mt-3 flex flex-col gap-1.5"
          >
            <label htmlFor="staff-phone" className="font-bold">Or use their mobile number</label>
            <div className="flex gap-3">
              <input id="staff-phone" type="tel" autoComplete="off" maxLength={25} value={phone} onChange={(e) => setPhone(e.target.value)} className="min-h-13 min-w-0 flex-1 rounded-xl border-2 border-ink px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand" />
              <button type="submit" disabled={busy || !phone.trim()} className="min-h-13 cursor-pointer rounded-xl border-2 border-ink px-5 font-bold hover:bg-mist focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand disabled:opacity-60">
                Find
              </button>
            </div>
          </form>
        </>
      )}
    </>
  );
}
