"use client";

import { useState } from "react";
import { Keypad } from "@/components/loyalty/Keypad";
import { MAX_TRIES, signIn, STAFF, STAFF_IDS, useDemo, type StaffId } from "./loyalty";

export function PinPad() {
  const { tries } = useDemo();
  const [who, setWho] = useState<StaffId>("hassan");
  const [pin, setPin] = useState("");

  const wrong = tries[who];
  const locked = wrong >= MAX_TRIES;
  const left = MAX_TRIES - wrong;

  function change(next: string) {
    setPin(next.length === 4 ? "" : next);
    if (next.length === 4) signIn(who, next);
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

      <Keypad
        pin={pin}
        onChange={change}
        disabled={locked}
        isError={wrong > 0}
        message={
          locked
            ? `${STAFF[who].name} is locked. Only the owner can unlock.`
            : wrong
              ? `Wrong PIN. ${left} ${left === 1 ? "try" : "tries"} left.`
              : `Demo PIN for ${STAFF[who].name}: ${STAFF[who].pin}`
        }
      />
    </>
  );
}
