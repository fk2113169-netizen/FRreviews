import type { ReactNode } from "react";
import { Stamps } from "./Stamps";

interface StampCardProps {
  shop: string;
  customer: string;
  stamps: number;
  needed: number;
  reward: string;
  children: ReactNode;
}

/** The customer's card. The scan code goes in as children. */
export function StampCard({ shop, customer, stamps, needed, reward, children }: StampCardProps) {
  const left = needed - stamps;
  const full = left <= 0;
  return (
    <article className="overflow-hidden rounded-[22px] bg-brand text-white">
      <div className="p-6">
        <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em] wrap-anywhere">{shop}</h1>
        <p className="mb-5 text-[#e4ecff] wrap-anywhere">{customer}’s stamp card</p>
        <Stamps count={stamps} total={needed} />
        <p aria-live="polite" className="mt-5 text-xl font-bold leading-snug">
          {full ? "Your reward is ready" : `${left} more ${left === 1 ? "stamp" : "stamps"} to go`}
        </p>
        <p className="text-[#e4ecff]">
          {full ? `${reward}. Show this card at the counter.` : `${reward} after ${needed} stamps`}
        </p>
      </div>
      <div className={`flex items-center gap-5 p-6 text-ink ${full ? "bg-sun" : "bg-sky"}`}>
        <div className="w-32 shrink-0 rounded-xl bg-white p-2.5">{children}</div>
        <p className="text-lg font-bold leading-snug">Show this to staff when you pay</p>
      </div>
    </article>
  );
}
