"use client";

import Link from "next/link";
import {
  addStamp,
  canUndo,
  CUSTOMER,
  giveReward,
  REWARD,
  signOut,
  STAFF,
  STAMPS_NEEDED,
  undo,
  useDemo,
} from "./loyalty";
import { PinPad } from "./PinPad";
import { Stamps } from "@/components/loyalty/Stamps";

const big =
  "min-h-16 w-full cursor-pointer rounded-xl px-5 text-xl font-extrabold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink";

export function StaffScreen() {
  const demo = useDemo();
  if (!demo.staff) return <PinPad />;

  const { stamps, history } = demo;
  const latest = history[0];
  const full = stamps === STAMPS_NEEDED;

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-4 rounded-xl bg-mist pl-4 pr-2">
        <p>
          Signed in as <strong>{STAFF[demo.staff].name}</strong>
        </p>
        <button
          type="button"
          onClick={signOut}
          className="min-h-11 cursor-pointer px-2 font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
        >
          Lock
        </button>
      </div>
      <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">{CUSTOMER}’s card</h1>
      <p className="mb-5 text-ink-soft">Staff see this after scanning the customer’s code.</p>
      <div className="rounded-[22px] bg-brand p-6 text-white">
        <Stamps count={stamps} total={STAMPS_NEEDED} />
        <p aria-live="polite" className="mt-5 text-xl font-bold">
          {full ? `Card full: give a ${REWARD.toLowerCase()}` : `${stamps} of ${STAMPS_NEEDED} stamps`}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {full ? (
          <button type="button" onClick={giveReward} className={`${big} bg-sun text-ink hover:bg-[#ffd966]`}>
            {REWARD} given
          </button>
        ) : (
          <button type="button" onClick={addStamp} className={`${big} bg-brand text-white hover:bg-brand-deep`}>
            Add a stamp
          </button>
        )}
        <div className="flex min-h-11 items-center justify-between gap-4">
          <p className="text-ink-soft">
            {latest?.action === "reward" && !latest.undone
              ? "Reward given. New card started."
              : "One stamp for each purchase."}
          </p>
          {canUndo(demo) && (
            <button
              type="button"
              onClick={undo}
              className="min-h-11 shrink-0 cursor-pointer font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
            >
              Undo
            </button>
          )}
        </div>
        <Link
          href="/demo/loyalty"
          className="flex min-h-13 items-center justify-center rounded-xl border-2 border-ink font-bold hover:bg-mist focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand"
        >
          See {CUSTOMER}’s card
        </Link>
      </div>
    </>
  );
}
