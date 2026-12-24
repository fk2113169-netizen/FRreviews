"use client";

import { useState } from "react";
import { CounterScene } from "./CounterScene";

const NAV = [
  { href: "#how", label: "How it works" },
  { href: "#kits", label: "Kits and prices" },
  { href: "#questions", label: "Questions" },
];

const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sun";

export function Hero() {
  const [tapped, setTapped] = useState(true);

  return (
    <div className="relative overflow-hidden bg-brand text-white">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[92px] border-t-10 border-[#ffe08a] bg-sun"
      />
      <header className="relative mx-auto flex max-w-[1240px] items-center justify-between gap-5 px-6 py-4.5">
        <a href="#top" className={`text-[25px] font-extrabold tracking-[-0.02em] ${focus}`}>
          FRreviews
        </a>
        <nav aria-label="Main" className="hidden gap-8 font-medium md:flex">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className={`py-2.5 hover:underline ${focus}`}>
              {item.label}
            </a>
          ))}
        </nav>
        <a
          href="#order"
          className={`whitespace-nowrap rounded-[10px] bg-white px-5 py-2.5 font-bold text-brand hover:bg-sky ${focus}`}
        >
          Order a kit
        </a>
      </header>

      <div className="relative mx-auto grid max-w-[1240px] gap-x-10 px-6 lg:grid-cols-2 lg:items-end">
        <div className="flex flex-col gap-6 pb-10 pt-11 lg:self-center lg:pb-34">
          <h1 className="text-[clamp(40px,5.2vw,66px)] font-extrabold leading-[1.02] tracking-[-0.025em]">
            Get Google reviews while customers are still at your counter
          </h1>
          <p className="max-w-[500px] text-xl leading-[1.45] text-[#e4ecff]">
            They hold their phone to the stand, tap once, and your Google review page opens. No app,
            no searching for your shop.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#order"
              className="rounded-xl bg-sun px-6 py-3.5 font-bold text-ink hover:bg-[#ffd966] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white"
            >
              Order on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setTapped(!tapped)}
              className={`cursor-pointer rounded-xl border-2 border-white px-5.5 py-3 font-bold hover:bg-brand-deep ${focus}`}
            >
              {tapped ? "Take the phone away" : "Tap the stand"}
            </button>
          </div>
          <p className="text-[#e4ecff]">
            Kits from Rs. 2,999, paid once. Delivered across Pakistan.
          </p>
        </div>
        <div className="pb-8.5">
          <CounterScene tapped={tapped} />
        </div>
      </div>
    </div>
  );
}
