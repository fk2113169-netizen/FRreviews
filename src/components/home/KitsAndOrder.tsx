"use client";

import { useState, type ReactNode } from "react";
import { KITS, rupees, type Kit } from "@/lib/orders";
import { CardsPicture, ReplyPicture, StandsPicture } from "./KitPictures";
import { OrderForm } from "./OrderForm";

const heading = "text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.02em]";
const card = "flex flex-col gap-3.5 rounded-[22px] p-7";
const price = "text-[38px] font-extrabold leading-[1.1] tracking-[-0.02em]";
const cardLink =
  "mt-auto rounded-xl p-3.5 text-center font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink";

const PLAN_INCLUDES = [
  "Two pocket cards included",
  "We write a reply to each new Google review",
  "You approve it on WhatsApp before we post it",
  "Replies in English, Urdu or Roman Urdu",
];

/** Prices and the order form share the chosen kit; children sit between them. */
export function KitsAndOrder({ children }: { children: ReactNode }) {
  const [kit, setKit] = useState<Kit>("stands");

  return (
    <>
      <section id="kits" className="mx-auto max-w-[1240px] px-6 py-16 md:py-22">
        <h2 className={heading}>Buy it once, or let us answer your reviews too</h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <article className={`${card} bg-mist`}>
            <CardsPicture />
            <h3 className="text-[26px] font-bold leading-tight">Two pocket cards</h3>
            <p className="text-ink-soft">
              For a single desk, or for anyone who works at the customer’s place.
            </p>
            <p className={price}>{rupees(KITS.cards.price)}</p>
            <p>Paid once. No monthly fee.</p>
            <a
              href="#order"
              onClick={() => setKit("cards")}
              className={`${cardLink} bg-ink text-white hover:bg-brand-deep`}
            >
              Order the cards
            </a>
          </article>

          <article className={`${card} bg-sun`}>
            <StandsPicture />
            <h3 className="text-[26px] font-bold leading-tight">Two counter stands</h3>
            <p>
              For a busy till or reception. Heavy acrylic, with a printed code as backup and two
              spare cards.
            </p>
            <p className={price}>{rupees(KITS.stands.price)}</p>
            <p>Paid once. Free shipping across Pakistan.</p>
            <a
              href="#order"
              onClick={() => setKit("stands")}
              className={`${cardLink} bg-ink text-white hover:bg-brand-deep`}
            >
              Order the stands
            </a>
          </article>

          <article className={`${card} bg-brand text-white`}>
            <ReplyPicture />
            <h3 className="text-[26px] font-bold leading-tight">Monthly plan</h3>
            <p className={price}>{rupees(KITS.plan.price)} a month</p>
            <p>Monthly subscription. Cancel anytime.</p>
            <ul>
              {PLAN_INCLUDES.map((item) => (
                <li key={item} className="border-t border-[#6f93f0] py-2.5">
                  {item}
                </li>
              ))}
            </ul>
            <a
              href="#order"
              onClick={() => setKit("plan")}
              className={`${cardLink} bg-white text-brand hover:bg-sky focus-visible:outline-sun`}
            >
              Start the plan
            </a>
          </article>
        </div>
      </section>

      {children}

      <section id="order" className="bg-sun">
        <div className="mx-auto max-w-[1240px] px-6 py-16 md:py-20">
          <OrderForm kit={kit} onKit={setKit} />
        </div>
      </section>
    </>
  );
}
