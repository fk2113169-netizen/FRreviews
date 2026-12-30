"use client";

import type { ReactNode } from "react";
import { CAFE, CUSTOMER, REWARD, STAMPS_NEEDED, useCard } from "./loyalty";
import { Stamps } from "./Stamps";

export function CustomerCard({ qr }: { qr: ReactNode }) {
  const { stamps } = useCard();
  const left = STAMPS_NEEDED - stamps;
  const full = left === 0;

  return (
    <article className="overflow-hidden rounded-[22px] bg-brand text-white">
      <div className="p-6">
        <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">{CAFE}</h1>
        <p className="mb-5 text-[#e4ecff]">{CUSTOMER}’s stamp card</p>
        <Stamps count={stamps} />
        <p aria-live="polite" className="mt-5 text-xl font-bold leading-snug">
          {full
            ? `Your ${REWARD.toLowerCase()} is ready`
            : `${left} more ${left === 1 ? "stamp" : "stamps"} to go`}
        </p>
        <p className="text-[#e4ecff]">
          {full ? "Show this card at the counter." : `${REWARD} after ${STAMPS_NEEDED} stamps`}
        </p>
      </div>
      <div className={`flex items-center gap-5 p-6 text-ink ${full ? "bg-sun" : "bg-sky"}`}>
        <div className="w-32 shrink-0 rounded-xl bg-white p-2.5">{qr}</div>
        <p className="text-lg font-bold leading-snug">Show this to staff when you pay</p>
      </div>
    </article>
  );
}
