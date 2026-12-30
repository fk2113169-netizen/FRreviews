"use client";

import { useState } from "react";
import { MAX_TRIES, signIn, STAFF, STAFF_IDS, useDemo, type StaffId } from "./loyalty";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const key =
  "min-h-15 cursor-pointer rounded-xl bg-mist text-2xl font-bold hover:bg-sky active:bg-sky focus-visible:outline-3 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40";

export function PinPad() {
  const { tries } = useDemo();
  const [who, setWho] = useState<StaffId>("hassan");
  const [pin, setPin] = useState("");

  const wrong = tries[who];
  const locked = wrong >= MAX_TRIES;
  const left = MAX_TRIES - wrong;

  function press(digit: string) {
    const next = pin + digit;
    if (next.length < 4) {
      setPin(next);
      return;
    }
    setPin("");
    signIn(who, next);
  }

  return (
    <>
      <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">Who’s serving?</h1>
      <p className="mb-4 text-ink-soft">Each person has their own PIN.</p>

      <div className="grid grid-cols-2 gap-3">
        {STAFF_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={who === id}
            onClick={() => {
              setWho(id);
              setPin("");
            }}
            className="min-h-13 cursor-pointer rounded-xl border-2 border-line text-lg font-bold hover:bg-mist focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
          >
            {STAFF[id].name}
          </button>
        ))}
      </div>

      <div role="img" aria-label={`${pin.length} of 4 numbers entered`} className="my-5 flex justify-center gap-4">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`size-4 rounded-full border-2 border-ink ${i < pin.length ? "bg-ink" : ""}`}
          />
        ))}
      </div>

      <p aria-live="polite" className={`mb-4 min-h-6 text-center ${wrong ? "font-bold text-[#8f1010]" : "text-ink-soft"}`}>
        {locked
          ? `${STAFF[who].name} is locked. Only the owner can unlock.`
          : wrong
            ? `Wrong PIN. ${left} ${left === 1 ? "try" : "tries"} left.`
            : `Demo PIN for ${STAFF[who].name}: ${STAFF[who].pin}`}
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        {KEYS.map((digit) => (
          <button key={digit} type="button" disabled={locked} onClick={() => press(digit)} className={key}>
            {digit}
          </button>
        ))}
        <span />
        <button type="button" disabled={locked} onClick={() => press("0")} className={key}>
          0
        </button>
        <button
          type="button"
          disabled={locked || !pin}
          onClick={() => setPin(pin.slice(0, -1))}
          className={`${key} text-lg!`}
        >
          Delete
        </button>
      </div>
    </>
  );
}
